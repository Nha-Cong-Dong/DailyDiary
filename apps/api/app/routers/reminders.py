"""Nhắc viết (ADR 0008): tắt bằng link trong email, không cần đăng nhập."""

from fastapi import APIRouter, Request, Response
from slowapi.util import get_remote_address

from app.core.errors import ApiError
from app.core.limits import rate_limit
from app.core.rate_limit import limiter
from app.db.client import Db
from app.routers.shares import PUBLIC_HEADERS
from app.services import reminders as reminder_service

router = APIRouter(tags=["reminders"])


@router.post("/public/reminders/{token}/off", status_code=204)
@limiter.limit(rate_limit("share_view"), key_func=get_remote_address)
async def turn_off_reminder(request: Request, response: Response, token: str, db: Db) -> Response:
    """Tắt nhắc viết bằng mã trong thư. POST (không phải GET) để máy quét link của hộp thư không tắt hộ."""
    if not await reminder_service.turn_off_by_token(db, token):
        raise ApiError(404, "NOT_FOUND", "Không tìm thấy", headers=PUBLIC_HEADERS)
    return Response(status_code=204, headers=PUBLIC_HEADERS)
