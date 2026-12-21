"""letters: đánh dấu đã báo thư đến ngày mở (ADR 0008).

`notified_on`: ngày địa phương (YYYY-MM-DD) đã gửi email báo; không có = chưa báo. Index theo `reveal_date` để
tác vụ `send_reminders` chỉ đọc thư mới đến hạn. Chạy lại được; thư cũ không cần điền.
"""

from copy import deepcopy

from pymongo import ASCENDING, IndexModel
from pymongo.asynchronous.database import AsyncDatabase

from app.db import collections as c
from app.db.migrations.m0012_letters import LETTERS_VALIDATOR

ID = "0016_letter_notified_on"


def letters_validator() -> dict:
    schema = deepcopy(LETTERS_VALIDATOR)
    schema["properties"]["notified_on"] = {"bsonType": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"}
    return schema


async def up(db: AsyncDatabase) -> None:
    await db.command({"collMod": c.LETTERS, "validator": {"$jsonSchema": letters_validator()}})
    await db[c.LETTERS].create_indexes([IndexModel([("reveal_date", ASCENDING)], name="ix_reveal")])
