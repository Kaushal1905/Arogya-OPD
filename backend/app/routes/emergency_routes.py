from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from app.services.fingerprint_service import find_best_match_from_bytes
from app.models.patient_model import PatientModel
from app.models.medical_history_model import get_medical_history_by_patient_id
from app.utils.auth_middleware import token_required
from app.utils.db import get_db

emergency_bp = Blueprint("emergency", __name__)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "bmp", "tif", "tiff"}
MAX_FINGERPRINT_BYTES = 5 * 1024 * 1024  # 5 MB

_patient_model = PatientModel()


def _allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def _log_emergency_scan(
    matched: bool,
    patient_id: str | None,
    score: int,
    confidence: float,
    status: str,
    finger_label: str | None = None,
) -> None:
    """Persist an audit entry in db.emergency_logs for every emergency scan."""
    try:
        db = get_db()
        db.emergency_logs.insert_one({
            "timestamp": datetime.now(timezone.utc),
            "matched": matched,
            "patient_id": patient_id,
            "finger_label": finger_label,
            "score": score,
            "confidence": confidence,
            "status": status,
            "ip_address": request.headers.get("X-Forwarded-For", request.remote_addr),
        })
    except Exception:
        # Never fail an emergency identification if audit logging encounters an error
        pass


@emergency_bp.route("/identify", methods=["POST"])
def emergency_identify():
    if "fingerprint" not in request.files:
        return jsonify({"success": False, "message": "No fingerprint file provided."}), 400

    file = request.files["fingerprint"]
    if file.filename == "" or not _allowed_file(file.filename):
        return jsonify({"success": False, "message": f"Invalid file. Allowed: {ALLOWED_EXTENSIONS}"}), 400

    file_bytes = file.read()
    if not file_bytes:
        return jsonify({"success": False, "message": "Uploaded file is empty."}), 400
    if len(file_bytes) > MAX_FINGERPRINT_BYTES:
        return jsonify({"success": False, "message": "File size exceeds 5 MB limit."}), 413

    try:
        match_result = find_best_match_from_bytes(file_bytes)
        score = match_result.get("score", 0)
        confidence = match_result.get("confidence", 0.0)
        finger_label = match_result.get("finger_label")

        if not match_result["matched"]:
            _log_emergency_scan(
                matched=False,
                patient_id=None,
                score=score,
                confidence=confidence,
                status="no_match",
            )
            return jsonify({
                "success": True,
                "matched": False,
                "message": match_result["message"],
                "fingerprint_score": score,
                "fingerprint_confidence": confidence,
            }), 200

        patient_id = match_result["patient_id"]
        patient = _patient_model.get_patient_by_id(patient_id)

        if not patient:
            _log_emergency_scan(
                matched=True,
                patient_id=patient_id,
                score=score,
                confidence=confidence,
                status="patient_not_found",
                finger_label=finger_label,
            )
            return jsonify({
                "success": False,
                "matched": True,
                "patient_id": patient_id,
                "message": "Fingerprint matched but patient record not found.",
            }), 404

        medical_history = get_medical_history_by_patient_id(patient_id)

        _log_emergency_scan(
            matched=True,
            patient_id=patient_id,
            score=score,
            confidence=confidence,
            status="matched",
            finger_label=finger_label,
        )

        return jsonify({
            "success": True,
            "matched": True,
            "patient": patient,
            "medical_history": medical_history,
            "fingerprint_score": score,
            "fingerprint_confidence": confidence,
            "finger_label": finger_label,
        }), 200

    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({"success": False, "message": f"Emergency identification failed: {str(e)}"}), 500


@emergency_bp.route("/logs", methods=["GET"])
@token_required
def get_emergency_logs():
    if request.current_user.get("role") != "admin":
        return jsonify({"error": "Unauthorized: Admins only"}), 403

    limit = min(int(request.args.get("limit", 50)), 200)
    db = get_db()
    cursor = db.emergency_logs.find({}).sort("timestamp", -1).limit(limit)
    logs = []
    for doc in cursor:
        ts = doc.get("timestamp")
        logs.append({
            "id": str(doc["_id"]),
            "timestamp": ts.isoformat() if isinstance(ts, datetime) else ts,
            "matched": doc.get("matched", False),
            "patient_id": doc.get("patient_id"),
            "finger_label": doc.get("finger_label"),
            "score": doc.get("score", 0),
            "confidence": doc.get("confidence", 0.0),
            "status": doc.get("status"),
            "ip_address": doc.get("ip_address"),
        })
    return jsonify({"success": True, "logs": logs, "count": len(logs)}), 200
