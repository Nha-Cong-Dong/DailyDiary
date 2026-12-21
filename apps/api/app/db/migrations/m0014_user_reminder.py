"""users: nhắc viết qua email (ADR 0008).

- `reminder_hour`: giờ địa phương (0–23) muốn được nhắc; null/không có = tắt.
- `reminder_sent_on`: ngày địa phương (YYYY-MM-DD) đã gửi nhắc gần nhất, để mỗi ngày chỉ một thư.
- Index thưa trên `reminder_hour`: tác vụ `send_reminders` chỉ quét người đã bật nhắc.

Chạy lại được: validator đặt bằng collMod (dựng lại từ m0011), index tên cố định.
Người dùng cũ không cần điền.
"""

from pymongo import ASCENDING, IndexModel
from pymongo.asynchronous.database import AsyncDatabase

from app.db import collections as c
from app.db.migrations import m0011_journal_requests

ID = "0014_user_reminder"


def users_validator() -> dict:
    schema = m0011_journal_requests.users_validator()
    schema["properties"]["reminder_hour"] = {"bsonType": ["int", "null"], "minimum": 0, "maximum": 23}
    schema["properties"]["reminder_sent_on"] = {
        "bsonType": ["string", "null"],
        "pattern": r"^\d{4}-\d{2}-\d{2}$",
    }
    return schema


async def up(db: AsyncDatabase) -> None:
    await db.command({"collMod": c.USERS, "validator": {"$jsonSchema": users_validator()}})
    await db[c.USERS].create_indexes(
        [IndexModel([("reminder_hour", ASCENDING)], name="ix_reminder_hour", sparse=True)]
    )
