---
name: social-journal-phase1-status
description: Trạng thái feat/social-journal — lỗi riêng tư đã sửa 30/11/2026 (chưa commit), Vitest chưa xác nhận
metadata:
  type: project
---

Nhánh `feat/social-journal` (F-11, ADR-0007) — trạng thái 2026-11-30:

- Giai đoạn 1–2, "Ngày này năm trước", thư gửi tương lai **xong code**. Giai đoạn 3 (nhóm, ADR 0008) chưa bắt đầu.
- Lỗi riêng tư (`docs/Backlog.md` mục 6, 8 dòng đầu; file bị `.gitignore`) **đã sửa 2026-11-30, chưa commit**. Người
  dùng chốt: xóa tài khoản thì giữ sổ chung ở trạng thái đã kết thúc cho người kia.
- Kiểm tra 2026-11-30: backend pytest đạt (lượt đầy đủ 402/403, ca lỗi sửa rồi chạy lại đạt); ruff, oxlint, tsc, build,
  gen:api đạt. **Vitest chưa có lượt sạch** (236/239, rồi 11 lỗi khi máy tải nặng, lượt ba bị dừng vì thiếu RAM).
- Còn trước khi merge: chạy lại Vitest, migration production 0010–0013, e2e cho social và thư. Chưa có PR.

**How to apply:** e2e local phải ép SMTP về Mailpit (`SMTP_HOST=127.0.0.1 SMTP_PORT=1025 SMTP_STARTTLS=false`, user và
mật khẩu rỗng) vì `apps/api/.env` dùng Gmail thật; đặt `VITE_API_URL=http://localhost:8000` vì `.env` /
`.env.development.local` trỏ nơi khác.
