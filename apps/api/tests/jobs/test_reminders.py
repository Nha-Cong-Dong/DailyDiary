"""services/reminders.py: chỉ nhắc người đã bật, tới giờ, hôm nay chưa ghi; mỗi ngày một thư."""

from datetime import UTC, date, datetime, timedelta
from uuid import uuid4

import pytest

from app.db import collections as c
from app.services import reminders

pytestmark = pytest.mark.anyio

# 14:30 UTC = 21:30 ở Asia/Ho_Chi_Minh (UTC+7).
NOW = datetime(2026, 12, 21, 14, 30, tzinfo=UTC)
TODAY = "2026-12-21"


def _entry(user_id, deleted_at=None) -> dict:
    return {
        "_id": uuid4(),
        "user_id": user_id,
        "entry_date": TODAY,
        "score": 3,
        "created_at": NOW,
        "updated_at": NOW,
        "deleted_at": deleted_at,
    }


@pytest.fixture
def outbox(monkeypatch):
    sent = []

    async def fake_send(mail):
        sent.append(mail)
        return True

    monkeypatch.setattr(reminders, "send_mail", fake_send)
    return sent


async def test_sends_once_only_to_due_users_without_entry(make_client, db, outbox):
    due = await make_client("due@example.com", reminder_hour=21)
    await make_client("later@example.com", reminder_hour=22)  # chưa tới giờ
    await make_client("off@example.com")  # chưa bật
    await make_client("gone@example.com", reminder_hour=20, deleted_at=NOW)  # đã xóa
    wrote = await make_client("wrote@example.com", reminder_hour=20)
    await db[c.ENTRIES].insert_one(_entry(wrote.user["_id"]))

    r = await reminders.send_due_reminders(db, NOW)
    assert (r.sent, r.failed) == (1, 0)
    assert [m.to for m in outbox] == ["due@example.com"]
    doc = await db[c.USERS].find_one({"_id": due.user["_id"]})
    assert doc["reminder_sent_on"] == TODAY
    assert "/today" in outbox[0].body and f"/r/{doc['reminder_token']}" in outbox[0].body

    # Lượt chạy sau trong cùng ngày không gửi lại.
    assert (await reminders.send_due_reminders(db, NOW)).sent == 0
    assert len(outbox) == 1


async def test_deleted_entry_still_gets_reminder(make_client, db, outbox):
    u = await make_client("trash@example.com", reminder_hour=21)
    await db[c.ENTRIES].insert_one(_entry(u.user["_id"], deleted_at=NOW))
    assert (await reminders.send_due_reminders(db, NOW)).sent == 1


async def test_failed_send_is_counted(make_client, db, monkeypatch):
    await make_client("fail@example.com", reminder_hour=0)

    async def broken(_):
        return False

    monkeypatch.setattr(reminders, "send_mail", broken)
    r = await reminders.send_due_reminders(db, NOW)
    assert (r.sent, r.failed) == (0, 1)


async def test_one_tap_off_link(make_client, anon, db, outbox):
    user = await make_client("tap@example.com", reminder_hour=21)
    await reminders.send_due_reminders(db, NOW)
    token = (await db[c.USERS].find_one({"_id": user.user["_id"]}))["reminder_token"]

    assert (await anon.post("/public/reminders/khong-co-ma-nay/off")).status_code == 404
    assert (await db[c.USERS].find_one({"_id": user.user["_id"]}))["reminder_hour"] == 21
    assert (await anon.post(f"/public/reminders/{token}/off")).status_code == 204
    assert (await db[c.USERS].find_one({"_id": user.user["_id"]}))["reminder_hour"] is None


def test_steps_thin_out_then_stop():
    """Không mở Jotly từ ngày 0: nhắc ngày 0–3, 7, 14, 30 rồi im; lỡ ngày mốc thì bù hôm sau."""
    start = date(2026, 1, 1)

    def days_sent(skip=()):
        sent, days = None, []
        for n in range(90):
            if n not in skip and reminders.due_step(start + timedelta(n), start, sent) is not None:
                sent = start + timedelta(n)
                days.append(n)
        return days

    assert days_sent() == [0, 1, 2, 3, 7, 14, 30]
    assert days_sent(skip={7}) == [0, 1, 2, 3, 8, 14, 30]


async def test_away_user_gets_last_mail_then_silence_until_back(make_client, db, outbox):
    u = await make_client("away@example.com", reminder_hour=21, last_active=NOW - timedelta(days=30))
    assert (await reminders.send_due_reminders(db, NOW)).sent == 1
    assert "thư nhắc cuối cùng" in outbox[0].body
    later = NOW + timedelta(days=5)
    assert (await reminders.send_due_reminders(db, later)).sent == 0
    # Mở lại Jotly: hôm sau được nhắc như thường.
    await db[c.USERS].update_one({"_id": u.user["_id"]}, {"$set": {"last_active": later}})
    assert (await reminders.send_due_reminders(db, later + timedelta(days=1))).sent == 1
    assert outbox[-1].subject == "Hôm nay của bạn thế nào?"


def _letter(user_id, reveal: str, authored: str) -> dict:
    return {
        "_id": uuid4(),
        "user_id": user_id,
        "content": "bí mật của tôi",
        "reveal_date": reveal,
        "authored_date": authored,
        "created_at": NOW,
    }


async def test_due_letters_notify_once_per_person(make_client, db, outbox):
    due = (await make_client("letter@example.com")).user["_id"]  # không cần bật nhắc viết
    west = (await make_client("west@example.com", timezone="America/Los_Angeles")).user["_id"]
    gone = (await make_client("gone@example.com", deleted_at=NOW)).user["_id"]
    old = (await make_client("old@example.com")).user["_id"]
    await db[c.LETTERS].insert_many(
        [
            _letter(due, TODAY, "2026-11-01"),
            _letter(due, "2026-12-20", "2026-11-02"),
            _letter(due, "2026-12-22", "2026-11-03"),  # mai mới mở
            _letter(west, TODAY, "2026-11-01"),  # ở Los Angeles mới 6:30 sáng
            _letter(gone, TODAY, "2026-11-01"),
            _letter(old, "2026-12-01", "2026-11-01"),  # đến hạn đã lâu
        ]
    )
    assert (await reminders.send_due_letters(db, NOW)).sent == 1
    assert [m.to for m in outbox] == ["letter@example.com"]
    assert "/profile/letters" in outbox[0].body and "bí mật" not in outbox[0].body
    assert (await reminders.send_due_letters(db, NOW)).sent == 0

    assert (await reminders.send_due_letters(db, NOW + timedelta(hours=2))).sent == 1
    assert outbox[-1].to == "west@example.com"
