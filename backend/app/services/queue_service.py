from datetime import datetime, timezone
from pymongo import ReturnDocument
from app.utils.db import get_db


def _serialize_queue_doc(doc: dict | None) -> dict | None:
    if not doc:
        return None
    created_at = doc.get("created_at")
    return {
        "id": str(doc["_id"]),
        "token": doc["token"],
        "patient_id": doc["patient_id"],
        "name": doc["name"],
        "priority": doc.get("priority", "normal"),
        "status": doc.get("status", "waiting"),
        "created_at": created_at.isoformat() if isinstance(created_at, datetime) else created_at,
    }


def _next_token_number(db) -> int:
    today_key = f"opd_token_{datetime.now(timezone.utc).strftime('%Y-%m-%d')}"
    counter = db.counters.find_one_and_update(
        {"_id": today_key},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return int(counter["seq"])


def add_patient_to_queue(patient_id: str, name: str, priority: str = "normal") -> dict:
    db = get_db()
    normalized_priority = priority.lower() if isinstance(priority, str) else "normal"
    if normalized_priority not in ("emergency", "normal"):
        normalized_priority = "normal"
    priority_rank = 0 if normalized_priority == "emergency" else 1

    # Prevent duplicate active queue entries for the same patient
    existing = db.queue.find_one({"patient_id": patient_id, "status": "waiting"})
    if existing:
        if normalized_priority == "emergency" and existing.get("priority") != "emergency":
            existing = db.queue.find_one_and_update(
                {"_id": existing["_id"]},
                {"$set": {"priority": "emergency", "priority_rank": 0}},
                return_document=ReturnDocument.AFTER,
            )
        return _serialize_queue_doc(existing)

    token = _next_token_number(db)
    doc = {
        "token": token,
        "patient_id": patient_id,
        "name": name,
        "priority": normalized_priority,
        "priority_rank": priority_rank,
        "status": "waiting",
        "created_at": datetime.now(timezone.utc),
    }
    res = db.queue.insert_one(doc)
    doc["_id"] = res.inserted_id
    return _serialize_queue_doc(doc)


def get_queue() -> list:
    db = get_db()
    cursor = db.queue.find({"status": "waiting"}).sort(
        [("priority_rank", 1), ("token", 1)]
    )
    return [_serialize_queue_doc(doc) for doc in cursor]


def next_patient() -> dict | None:
    db = get_db()
    doc = db.queue.find_one_and_update(
        {"status": "waiting"},
        {"$set": {"status": "called", "called_at": datetime.now(timezone.utc)}},
        sort=[("priority_rank", 1), ("token", 1)],
        return_document=ReturnDocument.AFTER,
    )
    return _serialize_queue_doc(doc)
