---
name: social-journal-phase1-status
description: Trạng thái feat/social-journal — 10/12/2026 mọi kiểm tra local đạt, còn migration production + PR
metadata:
  type: project
---

Nhánh `feat/social-journal` (F-11, ADR-0007) — trạng thái 2026-12-10:

- Giai đoạn 1–2, "Ngày này năm trước", thư gửi tương lai xong và đã commit (lỗi riêng tư vá ở `079b16a`). Giai đoạn 3 (nhóm, ADR 0008) chưa bắt đầu.
- 2026-12-10: pytest 403/403, ruff, oxlint, tsc, build, Vitest 240/240 đạt; e2e đầy đủ đạt (4 ca lần đầu lỗi do máy tải nặng, chạy lại đạt); thêm `e2e/social.spec.ts` + `e2e/letters.spec.ts`.
- Còn: migration production 0010–0013 (cần người dùng cấp quyền/thông tin prod), push + mở PR.

**How to apply:** test/e2e local: đặt `VITE_API_URL=http://localhost:8000` (`.env` trỏ prod nên RequireAuth.test lỗi nếu không đặt), ép SMTP về Mailpit (`SMTP_HOST=127.0.0.1 SMTP_PORT=1025 SMTP_STARTTLS=false`, user/mật khẩu rỗng). Playwright tự chạy API ở :8000 — chỉ an toàn khi container `jotly-prod-api-1` đang tắt.
