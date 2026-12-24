"""scripts/metrics.py: chỉ số giữ chân beta — đếm đúng nhóm, bỏ tài khoản đã xóa, không lộ nội dung."""

from datetime import UTC, datetime, timedelta

import pytest

from app.db import collections as c
from app.services.entries import user_today
from scripts.metrics import collect
from tests.api.test_shared_journals import _journal

pytestmark = pytest.mark.anyio


async def test_metrics_counts_cohorts_and_hides_content(make_client, db):
    now = datetime.now(UTC)
    old = now - timedelta(days=40)
    alice = await make_client("alice@example.com", joined_at=old)
    bob = await make_client("bob@example.com", joined_at=old)
    await make_client("carol@example.com", joined_at=now - timedelta(days=2))  # chưa vào nhóm D7
    await make_client("gone@example.com", joined_at=old, deleted_at=now)  # đã xóa: không đếm

    today = user_today("Asia/Ho_Chi_Minh", now).isoformat()
    secret = "Tiêu đề bí mật"
    r = await alice.put(f"/entries/{today}", json={"score": 4, "title": secret, "keywords": ["riêng"]})
    assert r.status_code == 200, r.text
    jid = await _journal(alice, bob, db)
    r = await alice.put(f"/journals/{jid}/entries/{today}", json={"score": 5, "title": secret})
    assert r.status_code == 200, r.text

    out = await collect(db, datetime.now(UTC))

    assert out["Người dùng"] == "3"
    assert out["D7"] == "1/2 (50%)"  # alice còn ghi, bob không; carol chưa đủ 7 ngày
    assert out["D30"] == "1/2 (50%)"
    assert out["Ghi đúng ngày"] == "1/1 (100%)"
    assert out["Ngày ghi/tuần (28 ngày)"] == "0.2 (1 người)"
    assert out["Sổ chung còn ấm (14 ngày)"] == "1/1 (100%)"
    text = repr(out)
    assert secret not in text and "riêng" not in text and "alice" not in text
    assert await db[c.ENTRIES].count_documents({}) == 1  # chỉ đọc, không ghi gì thêm
