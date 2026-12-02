import io
from datetime import datetime, timezone
import cv2
import numpy as np
from bson import Binary
from app.utils.db import get_db

SIMILARITY_THRESHOLD = 50
RESIZE_DIM = (300, 300)
MAX_FEATURES = 500


def preprocess_gray_array(gray_img: np.ndarray) -> np.ndarray:
    """Resize grayscale fingerprint, reduce sensor noise, and enhance ridge contrast via CLAHE."""
    if gray_img is None:
        raise ValueError("Invalid or unreadable fingerprint image.")
    resized = cv2.resize(gray_img, RESIZE_DIM)
    denoised = cv2.GaussianBlur(resized, (3, 3), 0)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    return clahe.apply(denoised)


def preprocess_image(image_path: str) -> np.ndarray:
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise FileNotFoundError(f"Cannot read image at path: {image_path}")
    return preprocess_gray_array(img)


def preprocess_image_bytes(image_bytes: bytes) -> np.ndarray:
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise ValueError("Could not decode uploaded fingerprint image.")
    return preprocess_gray_array(img)


def extract_features(image: np.ndarray):
    orb = cv2.ORB_create(nfeatures=MAX_FEATURES)
    keypoints, descriptors = orb.detectAndCompute(image, None)
    return keypoints, descriptors


def serialize_descriptors(descriptors: np.ndarray) -> bytes:
    buf = io.BytesIO()
    np.save(buf, descriptors, allow_pickle=False)
    return buf.getvalue()


def deserialize_descriptors(blob: bytes) -> np.ndarray:
    buf = io.BytesIO(blob)
    return np.load(buf, allow_pickle=False)


def _normalize_finger_label(finger_label: str | None) -> str:
    label = (finger_label or "right_thumb").strip().lower().replace(" ", "_")
    return label or "right_thumb"


def save_fingerprint_to_db(
    patient_id: str,
    image_bytes: bytes,
    image_path: str | None = None,
    finger_label: str = "right_thumb",
) -> dict:
    """Extract ORB descriptors from fingerprint bytes and persist them in MongoDB."""
    processed = preprocess_image_bytes(image_bytes)
    _, descriptors = extract_features(processed)
    if descriptors is None or len(descriptors) == 0:
        raise ValueError("No fingerprint features could be extracted from the uploaded image.")

    normalized_label = _normalize_finger_label(finger_label)
    db = get_db()
    serialized = Binary(serialize_descriptors(descriptors))
    doc = {
        "patient_id": patient_id,
        "finger_label": normalized_label,
        "descriptors": serialized,
        "descriptor_count": int(len(descriptors)),
        "image_path": image_path,
        "updated_at": datetime.now(timezone.utc),
    }
    db.fingerprints.update_one(
        {"patient_id": patient_id, "finger_label": normalized_label},
        {"$set": doc},
        upsert=True,
    )
    return {
        "patient_id": patient_id,
        "finger_label": normalized_label,
        "descriptor_count": int(len(descriptors)),
    }


def match_descriptors(desc1: np.ndarray, desc2: np.ndarray) -> int:
    if desc1 is None or desc2 is None or len(desc1) < 2 or len(desc2) < 2:
        return 0
    bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)
    matches = bf.knnMatch(desc1, desc2, k=2)
    good_matches = [m for pair in matches if len(pair) == 2 for m, n in [pair] if m.distance < 0.75 * n.distance]
    return len(good_matches)


def _match_against_records(query_desc: np.ndarray | None) -> dict:
    if query_desc is None or len(query_desc) == 0:
        return {
            "matched": False,
            "patient_id": None,
            "score": 0,
            "confidence": 0.0,
            "message": "No features extracted from query fingerprint.",
        }

    db = get_db()
    stored_records = list(
        db.fingerprints.find(
            {},
            {"patient_id": 1, "finger_label": 1, "descriptors": 1, "image_path": 1},
        )
    )
    best_score = 0
    best_patient_id = None
    best_finger_label = None

    for record in stored_records:
        stored_desc = None
        if record.get("descriptors"):
            try:
                stored_desc = deserialize_descriptors(bytes(record["descriptors"]))
            except Exception:
                stored_desc = None

        # Backwards-compatible fallback for older disk-only records
        if stored_desc is None and record.get("image_path"):
            try:
                stored_img = preprocess_image(record["image_path"])
                _, stored_desc = extract_features(stored_img)
                if stored_desc is not None and len(stored_desc) > 0:
                    db.fingerprints.update_one(
                        {"_id": record["_id"]},
                        {
                            "$set": {
                                "descriptors": Binary(serialize_descriptors(stored_desc)),
                                "descriptor_count": int(len(stored_desc)),
                            }
                        },
                    )
            except FileNotFoundError:
                continue

        if stored_desc is None:
            continue

        score = match_descriptors(query_desc, stored_desc)
        if score > best_score:
            best_score = score
            best_patient_id = record["patient_id"]
            best_finger_label = record.get("finger_label", "right_thumb")

    confidence = round(min(100.0, (best_score / max(len(query_desc), 1)) * 100.0), 1)

    if best_score >= SIMILARITY_THRESHOLD:
        return {
            "matched": True,
            "patient_id": best_patient_id,
            "finger_label": best_finger_label,
            "score": best_score,
            "confidence": confidence,
            "message": "Fingerprint matched successfully.",
        }

    return {
        "matched": False,
        "patient_id": None,
        "score": best_score,
        "confidence": confidence,
        "message": "No matching fingerprint found above threshold.",
    }


def find_best_match(query_image_path: str) -> dict:
    query_img = preprocess_image(query_image_path)
    _, query_desc = extract_features(query_img)
    return _match_against_records(query_desc)


def find_best_match_from_bytes(image_bytes: bytes) -> dict:
    query_img = preprocess_image_bytes(image_bytes)
    _, query_desc = extract_features(query_img)
    return _match_against_records(query_desc)
