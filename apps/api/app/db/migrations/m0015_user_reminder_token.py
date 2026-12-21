"""users: mã tắt nhắc viết một chạm (ADR 0008).

`reminder_token`: chuỗi ngẫu nhiên đặt lần đầu gửi thư nhắc; link trong thư dùng nó để tắt nhắc mà không
cần đăng nhập. Unique, chỉ với người đã có mã (không lưu null). Chạy lại được; người dùng cũ không cần điền.
"""

from pymongo import ASCENDING, IndexModel
from pymongo.asynchronous.database import AsyncDatabase

from app.db import collections as c
from app.db.migrations import m0014_user_reminder

ID = "0015_user_reminder_token"


def users_validator() -> dict:
    schema = m0014_user_reminder.users_validator()
    schema["properties"]["reminder_token"] = {"bsonType": "string", "minLength": 16, "maxLength": 64}
    return schema


async def up(db: AsyncDatabase) -> None:
    await db.command({"collMod": c.USERS, "validator": {"$jsonSchema": users_validator()}})
    await db[c.USERS].create_indexes(
        [
            IndexModel(
                [("reminder_token", ASCENDING)],
                name="ux_reminder_token",
                unique=True,
                partialFilterExpression={"reminder_token": {"$type": "string"}},
            )
        ]
    )
