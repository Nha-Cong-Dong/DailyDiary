"""Nhắc viết qua email (ADR 0008): tác vụ `send_reminders` chạy theo lịch mỗi giờ.

Một người nhận thư khi: đã bật nhắc (`reminder_hour`), giờ địa phương đã tới giờ nhắc, hôm nay
(theo múi giờ hồ sơ) chưa có trang, và hôm nay chưa được nhắc. Lịch GitHub hay chạy trễ, nên "đã tới giờ" (>=)
chứ không "đúng giờ". Đánh dấu `reminder_sent_on` trước khi gửi: hai lượt chạy chồng nhau không gửi hai thư;
gửi lỗi thì mất thư hôm đó.

Thư không chứa gì từ nhật ký; không log địa chỉ hay nội dung thư, chỉ số lượng.
"""

import secrets
from dataclasses import dataclass
from datetime import datetime
from zoneinfo import ZoneInfo

from pymongo.asynchronous.database import AsyncDatabase

from app.core.config import settings
from app.core.mailer import Mail, send_mail
from app.db import collections as c
from app.services.entries import ACTIVE


@dataclass
class ReminderRun:
    sent: int = 0
    failed: int = 0


def reminder_mail(email: str, token: str) -> Mail:
    base = settings.frontend_url.rstrip("/")
    return Mail(
        to=email,
        subject="Hôm nay của bạn thế nào?",
        body=(
            "Chào bạn,\n\n"
            "Hôm nay bạn chưa ghi gì vào Jotly. Chỉ cần một chạm chấm điểm là xong trang hôm nay:\n"
            f"{base}/today\n\n"
            f"Không muốn nhận thư này nữa? Tắt nhắc viết bằng một chạm: {base}/r/{token}\n\n"
            "Jotly\n"
        ),
    )


async def send_due_reminders(db: AsyncDatabase, now: datetime) -> ReminderRun:
    run = ReminderRun()
    # shortcut: quét mọi người đã bật nhắc rồi lọc giờ ở Python; đủ cho vài nghìn người,
    # nhiều hơn thì lưu sẵn giờ nhắc theo UTC để lọc trong truy vấn.
    users = db[c.USERS].find(
        {"reminder_hour": {"$type": "int"}, "deleted_at": None},
        {"email": 1, "timezone": 1, "reminder_hour": 1, "reminder_sent_on": 1, "reminder_token": 1},
    )
    async for u in users:
        local = now.astimezone(ZoneInfo(u["timezone"]))
        today = local.date().isoformat()
        if local.hour < u["reminder_hour"] or u.get("reminder_sent_on") == today:
            continue
        if await db[c.ENTRIES].find_one({"user_id": u["_id"], "entry_date": today, **ACTIVE}, {"_id": 1}):
            continue
        token = u.get("reminder_token") or secrets.token_urlsafe(24)
        claimed = await db[c.USERS].update_one(
            {"_id": u["_id"], "reminder_sent_on": {"$ne": today}},
            {"$set": {"reminder_sent_on": today, "reminder_token": token}},
        )
        if not claimed.modified_count:
            continue
        if await send_mail(reminder_mail(u["email"], token)):
            run.sent += 1
        else:
            run.failed += 1
    return run


async def turn_off_by_token(db: AsyncDatabase, token: str) -> bool:
    """Tắt nhắc cho người giữ `token` (link trong thư). False nếu mã sai hoặc tài khoản đang chờ xóa."""
    res = await db[c.USERS].update_one(
        {"reminder_token": token, "deleted_at": None}, {"$set": {"reminder_hour": None}}
    )
    return res.matched_count == 1
