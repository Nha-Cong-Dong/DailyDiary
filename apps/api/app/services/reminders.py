"""Nhắc viết qua email (ADR 0008): tác vụ `send_reminders` chạy theo lịch mỗi giờ.

Một người nhận thư khi: đã bật nhắc (`reminder_hour`), giờ địa phương đã tới giờ nhắc, hôm nay
(theo múi giờ hồ sơ) chưa có trang, và hôm nay chưa được nhắc. Người không mở Jotly nữa thì nhắc thưa dần rồi
dừng (`REMIND_STEPS`). Lịch GitHub hay chạy trễ, nên "đã tới giờ" (>=)
chứ không "đúng giờ". Đánh dấu `reminder_sent_on` trước khi gửi: hai lượt chạy chồng nhau không gửi hai thư;
gửi lỗi thì mất thư hôm đó.

Cùng tác vụ còn báo thư gửi tương lai vừa đến ngày mở (`send_due_letters`), mỗi thư một lần.

Thư không chứa gì từ nhật ký; không log địa chỉ hay nội dung thư, chỉ số lượng.
"""

import secrets
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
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


# Số ngày không mở Jotly mà vẫn nhắc; quá mốc cuối thì im cho tới khi người dùng quay lại.
REMIND_STEPS = (0, 1, 2, 3, 7, 14, 30)
AWAY_FROM = 7
# Thư gửi tương lai: báo từ giờ này (địa phương), bỏ qua thư đã đến hạn quá lâu.
LETTER_HOUR = 8
LETTER_WINDOW = timedelta(days=7)


def due_step(today: date, last_active: date, sent_on: date | None) -> int | None:
    """Mốc cần nhắc hôm nay, hoặc None. Lịch chạy trễ qua mất ngày mốc thì ngày sau vẫn nhắc bù."""
    idle = max(0, (today - last_active).days)
    step = max(s for s in REMIND_STEPS if s <= idle)
    if sent_on is not None and (sent_on - last_active).days >= step:
        return None  # đã nhắc cho mốc này kể từ lần cuối họ mở Jotly
    return step


def reminder_mail(email: str, token: str, step: int = 0) -> Mail:
    base = settings.frontend_url.rstrip("/")
    subject = "Hôm nay của bạn thế nào?"
    lead = "Hôm nay bạn chưa ghi gì vào Jotly. Chỉ cần một chạm chấm điểm là xong trang hôm nay:"
    if step >= AWAY_FROM:
        subject = "Cuốn sổ của bạn vẫn ở đây"
        lead = "Lâu rồi bạn chưa ghé Jotly. Các trang cũ vẫn còn nguyên, và hôm nay bắt đầu lại được ngay:"
    last = "Đây là thư nhắc cuối cùng cho tới khi bạn quay lại.\n\n" if step == REMIND_STEPS[-1] else ""
    return Mail(
        to=email,
        subject=subject,
        body=(
            "Chào bạn,\n\n"
            f"{lead}\n"
            f"{base}/today\n\n"
            f"{last}"
            f"Không muốn nhận thư này nữa? Tắt nhắc viết bằng một chạm: {base}/r/{token}\n\n"
            "Jotly\n"
        ),
    )


def letter_mail(email: str) -> Mail:
    base = settings.frontend_url.rstrip("/")
    return Mail(
        to=email,
        subject="Thư bạn gửi cho mình đã tới ngày mở",
        body=(
            "Chào bạn,\n\n"
            "Bạn từng viết một lá thư cho chính mình và hẹn mở vào lúc này. Mở thư ở đây:\n"
            f"{base}/profile/letters\n\n"
            "Jotly chỉ báo một lần, và không ai khác đọc được thư của bạn.\n\n"
            "Jotly\n"
        ),
    )


async def send_due_reminders(db: AsyncDatabase, now: datetime) -> ReminderRun:
    run = ReminderRun()
    # shortcut: quét mọi người đã bật nhắc rồi lọc giờ ở Python; đủ cho vài nghìn người,
    # nhiều hơn thì lưu sẵn giờ nhắc theo UTC để lọc trong truy vấn.
    users = db[c.USERS].find(
        {"reminder_hour": {"$type": "int"}, "deleted_at": None},
        {
            "email": 1,
            "timezone": 1,
            "reminder_hour": 1,
            "reminder_sent_on": 1,
            "reminder_token": 1,
            "last_active": 1,
            "joined_at": 1,
        },
    )
    async for u in users:
        tz = ZoneInfo(u["timezone"])
        local = now.astimezone(tz)
        today = local.date().isoformat()
        sent_on = u.get("reminder_sent_on")
        if local.hour < u["reminder_hour"] or sent_on == today:
            continue
        last_active = (u.get("last_active") or u["joined_at"]).astimezone(tz).date()
        step = due_step(local.date(), last_active, date.fromisoformat(sent_on) if sent_on else None)
        if step is None:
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
        if await send_mail(reminder_mail(u["email"], token, step)):
            run.sent += 1
        else:
            run.failed += 1
    return run


async def send_due_letters(db: AsyncDatabase, now: datetime) -> ReminderRun:
    """Báo cho người có thư vừa đến ngày mở. Nhiều thư cùng tới hạn thì chỉ một email."""
    run = ReminderRun()
    utc_day = now.astimezone(UTC).date()
    # Rộng hơn một ngày mỗi phía cho mọi múi giờ; ngày đúng của từng người xét lại bên dưới.
    around = {
        "$gte": (utc_day - LETTER_WINDOW - timedelta(days=1)).isoformat(),
        "$lte": (utc_day + timedelta(days=1)).isoformat(),
    }
    waiting = db[c.LETTERS].find({"reveal_date": around, "notified_on": None}, {"user_id": 1})
    for user_id in {doc["user_id"] async for doc in waiting}:
        u = await db[c.USERS].find_one({"_id": user_id, "deleted_at": None}, {"email": 1, "timezone": 1})
        if not u:
            continue
        local = now.astimezone(ZoneInfo(u["timezone"]))
        if local.hour < LETTER_HOUR:
            continue
        today = local.date()
        # Đánh dấu trước khi gửi, như nhắc viết.
        claimed = await db[c.LETTERS].update_many(
            {
                "user_id": user_id,
                "notified_on": None,
                "reveal_date": {"$gte": (today - LETTER_WINDOW).isoformat(), "$lte": today.isoformat()},
            },
            {"$set": {"notified_on": today.isoformat()}},
        )
        if not claimed.modified_count:
            continue
        if await send_mail(letter_mail(u["email"])):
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
