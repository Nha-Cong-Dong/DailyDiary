"""In chỉ số giữ chân cho giai đoạn beta (Roadmap §1.3). Chỉ đọc DB, chỉ in số tổng hợp.

    uv run --env-file .env.metrics python scripts/metrics.py

Dùng user Atlas chỉ có quyền `read` (không dùng `jotly_migrate`).
Không in email, id, tiêu đề, nội dung hay từ khóa.

Định nghĩa (mọi phép đếm bỏ tài khoản đã xóa hoặc đang chờ xóa và trang trong thùng rác):
- D7/D30: nhóm = người tham gia (`joined_at`) từ N ngày trước trở về trước;
  "còn dùng" = có trang được ghi hoặc sửa (`updated_at`) từ `joined_at` + N ngày trở đi.
- Ngày ghi/tuần: trung bình số ngày có trang trong 28 ngày gần nhất (theo "hôm nay" của từng người) / 4,
  chỉ tính người có ít nhất một trang trong khoảng đó.
- Ghi đúng ngày: trang không phải ghi bù theo `services/calendar.is_backfilled`
  (cùng luật với Year in Pixels).
- Sổ chung còn ấm: sổ đang hoạt động có mục chung (của ai cũng được) với `created_at` trong 14 ngày gần nhất.
"""

import asyncio
import sys
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

# để import được app/ khi chạy bằng đường dẫn file
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from pymongo.asynchronous.database import AsyncDatabase

from app.core.config import settings
from app.db import collections as c
from app.db.client import make_client
from app.services.calendar import is_backfilled
from app.services.entries import ACTIVE, user_today

WARM_DAYS = 14


def _pct(part: int, whole: int) -> str:
    return f"{part}/{whole}" + (f" ({part * 100 / whole:.0f}%)" if whole else "")


async def collect(db: AsyncDatabase, now: datetime) -> dict[str, str]:
    # shortcut: đọc hết trang (vài trường) rồi tính bằng Python, đủ cho beta vài trăm người;
    # nhiều hơn thì chuyển sang aggregate.
    users = {
        u["_id"]: u
        for u in await db[c.USERS]
        .find({"deleted_at": None}, {"_id": 1, "timezone": 1, "joined_at": 1})
        .to_list()
    }
    entries = (
        await db[c.ENTRIES]
        .find(
            {"user_id": {"$in": list(users)}, **ACTIVE},
            {"_id": 0, "user_id": 1, "entry_date": 1, "created_at": 1, "updated_at": 1},
        )
        .to_list()
    )
    by_user: dict = {}
    on_time = 0
    for e in entries:
        u = users[e["user_id"]]
        day = date.fromisoformat(e["entry_date"])
        by_user.setdefault(e["user_id"], []).append((day, e["updated_at"]))
        on_time += not is_backfilled(day, e["created_at"], ZoneInfo(u["timezone"]))

    out = {"Người dùng": str(len(users)), "Có ít nhất 1 trang": _pct(len(by_user), len(users))}
    for n in (7, 30):
        cohort = [u for u in users.values() if u["joined_at"] <= now - timedelta(days=n)]
        kept = sum(
            any(upd >= u["joined_at"] + timedelta(days=n) for _, upd in by_user.get(u["_id"], []))
            for u in cohort
        )
        out[f"D{n}"] = _pct(kept, len(cohort))

    weekly = []
    for uid, rows in by_user.items():
        since = user_today(users[uid]["timezone"], now) - timedelta(days=27)
        days = {d for d, _ in rows if d >= since}
        if days:
            weekly.append(len(days) / 4)
    avg = f"{sum(weekly) / len(weekly):.1f} ({len(weekly)} người)" if weekly else "-"
    out["Ngày ghi/tuần (28 ngày)"] = avg
    out["Ghi đúng ngày"] = _pct(on_time, len(entries))

    journals = await db[c.SHARED_JOURNALS].find({"status": "active"}, {"_id": 1}).to_list()
    warm_ids = await db[c.SHARED_ENTRIES].distinct(
        "journal_id",
        {
            "journal_id": {"$in": [j["_id"] for j in journals]},
            "created_at": {"$gte": now - timedelta(days=WARM_DAYS)},
            **ACTIVE,
        },
    )
    out[f"Sổ chung còn ấm ({WARM_DAYS} ngày)"] = _pct(len(warm_ids), len(journals))
    return out


async def _main() -> None:
    client = make_client(settings.mongodb_uri)
    try:
        stats = await collect(client[settings.mongodb_db], datetime.now(UTC))
    finally:
        await client.close()
    print(f"[{settings.mongodb_db}] {datetime.now(UTC):%Y-%m-%d %H:%M} UTC")
    for name, value in stats.items():
        print(f"  {name}: {value}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")  # console Windows mặc định cp1252
    asyncio.run(_main())
