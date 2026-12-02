import os
import uuid
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from app.services.fingerprint_service import (
    find_best_match_from_bytes,
    save_fingerprint_to_db,
)
from app.utils.auth_middleware import token_required
from app.utils.db import get_db

fingerprint_bp = Blueprint("fingerprint", __name__)

FINGERPRINT_DATA_DIR = os.path.normpath(
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "fingerprint_data")
)
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "bmp", "tif", "tiff"}
MAX_FINGERPRINT_BYTES = 5 * 1024 * 1024  # 5 MB


def _allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def _read_validated_file(file) -> tuple[bytes | None, tuple | None]:
    if not file or file.filename == "":
        return None, (jsonify({"success": False, "message": "Empty filename."}), 400)
    if not _allowed_file(file.filename):
        return None, (
            jsonify({"success": False, "message": f"File type not allowed. Use: {ALLOWED_EXTENSIONS}"}),
            400,
        )
    file_bytes = file.read()
    if not file_bytes:
        return None, (jsonify({"success": False, "message": "Uploaded file is empty."}), 400)
    if len(file_bytes) > MAX_FINGERPRINT_BYTES:
        return None, (
            jsonify({"success": False, "message": "File size exceeds 5 MB limit."}),
            413,
        )
    file.seek(0)
    return file_bytes, None


def _save_uploaded_file(file) -> str:
    os.makedirs(FINGERPRINT_DATA_DIR, exist_ok=True)
    ext = secure_filename(file.filename).rsplit(".", 1)[-1]
    unique_name = f"{uuid.uuid4().hex}.{ext}"
    save_path = os.path.join(FINGERPRINT_DATA_DIR, unique_name)
    file.save(save_path)
    return save_path


@fingerprint_bp.route("/upload-fingerprint", methods=["POST"])
@token_required
def upload_fingerprint():
    patient_id = request.form.get("patient_id", "").strip()
    if not patient_id:
        return jsonify({"success": False, "message": "patient_id is required."}), 400

    if "fingerprint" not in request.files:
        return jsonify({"success": False, "message": "No fingerprint file provided."}), 400

    file = request.files["fingerprint"]
    file_bytes, err_response = _read_validated_file(file)
    if err_response:
        return err_response

    try:
        finger_label = request.form.get("finger_label", "right_thumb")
        image_path = _save_uploaded_file(file)
        saved = save_fingerprint_to_db(
            patient_id=patient_id,
            image_bytes=file_bytes,
            image_path=image_path,
            finger_label=finger_label,
        )
        return jsonify({
            "success": True,
            "message": "Fingerprint uploaded and descriptors persisted in MongoDB.",
            "patient_id": patient_id,
            "finger_label": saved["finger_label"],
            "descriptor_count": saved["descriptor_count"],
            "image_path": image_path,
        }), 201
    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({"success": False, "message": f"Server error: {str(e)}"}), 500


@fingerprint_bp.route("/match-fingerprint", methods=["POST"])
@token_required
def match_fingerprint():
    if "fingerprint" not in request.files:
        return jsonify({"success": False, "message": "No fingerprint file provided."}), 400

    file = request.files["fingerprint"]
    file_bytes, err_response = _read_validated_file(file)
    if err_response:
        return err_response

    try:
        result = find_best_match_from_bytes(file_bytes)
        return jsonify({"success": True, **result}), 200
    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({"success": False, "message": f"Server error: {str(e)}"}), 500


@fingerprint_bp.route("/patient/<patient_id>", methods=["GET"])
@token_required
def get_patient_fingerprints(patient_id):
    db = get_db()
    records = list(
        db.fingerprints.find(
            {"patient_id": patient_id},
            {"_id": 0, "patient_id": 1, "finger_label": 1, "descriptor_count": 1, "updated_at": 1},
        )
    )
    for rec in records:
        if "finger_label" not in rec:
            rec["finger_label"] = "right_thumb"
        if rec.get("updated_at"):
            rec["updated_at"] = rec["updated_at"].isoformat()
    return jsonify({"success": True, "patient_id": patient_id, "fingerprints": records}), 200
