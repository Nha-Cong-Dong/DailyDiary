# 0008. Nhắc viết qua email

- Trạng thái: Chấp nhận
- Ngày: 21/12/2026
- Liên quan: Project_Specs.md mục 2.1, 2.2, 5.4 (`users`), 6 (tác vụ) · `apps/api/app/services/reminders.py` ·
  migration `m0014_user_reminder.py` · UX audit 21/12/2026

## Bối cảnh

Rà UX ngày 21/12/2026 cho thấy Jotly không có gì kéo người dùng quay lại vào ngày hôm sau: không thông báo đẩy, không
email. Với nhật ký, quên một ngày thường thành quên hẳn. Đặc tả (mục 2.2) loại thông báo đẩy và PWA; Roadmap ghi "nhắc
viết (thông báo đẩy, email dự phòng)". Hạ tầng email (SMTP, `core/mailer.py`) và lịch chạy mỗi giờ (`jobs.yml`) đã có.

## Quyết định

- Nhắc bằng **email**, chưa làm thông báo đẩy/PWA (vẫn ngoài phạm vi; iPhone chỉ nhận đẩy khi đã thêm web vào màn hình chính).
- Người dùng chọn **giờ địa phương (0–23)**; `users.reminder_hour`, null = tắt. Gợi ý bật sẵn 21:00 ở bước 3 lần đầu
  (công tắc hiện rõ, tắt được trước khi bấm "Bắt đầu viết"); sửa trong Hồ sơ.
- Tác vụ `send_reminders` chạy cùng lịch mỗi giờ. Gửi khi giờ địa phương **đã tới** giờ nhắc (lịch GitHub hay trễ),
  hôm nay theo múi giờ hồ sơ chưa có trang, và chưa nhắc hôm nay (`users.reminder_sent_on`). Đánh dấu trước rồi mới gửi,
  để hai lượt chạy chồng nhau không gửi hai thư; gửi lỗi thì mất thư hôm đó.
- Thư chỉ tiếng Việt (như email hệ thống khác), không chứa gì từ nhật ký; có link mở trang hôm nay và link tắt nhắc.
- Quét mọi người đã bật nhắc rồi lọc giờ ở Python (`shortcut` trong code): đủ cho vài nghìn người.

## Hệ quả

- `/privacy` nêu thêm email nhắc viết.
- `jobs.yml` cần SMTP (đã có) và `FRONTEND_URL` cho link trong thư.
- Thư có link tắt một chạm: mỗi người có `users.reminder_token` ngẫu nhiên (đặt lần gửi đầu, migration `m0015`),
  trang công khai `/r/:token` có nút bấm gọi `POST /public/reminders/{token}/off` (POST để máy quét link của hộp thư
  không tắt hộ). Mã chỉ cho phép tắt nhắc, không đọc hay đổi gì khác; sai mã trả 404.
- **Bổ sung 22/12/2026 — thưa dần:** người không mở Jotly nữa (`users.last_active`) chỉ được nhắc ở ngày 0–3, 7, 14, 30
  kể từ lần cuối, rồi im cho tới khi quay lại. Không cần trường mới: mốc đã nhắc suy ra từ `reminder_sent_on`.
- **Bổ sung 22/12/2026 — thư gửi tương lai:** cùng tác vụ `send_reminders` gửi một email khi thư tới ngày mở, từ 8 giờ
  sáng địa phương, mỗi thư một lần (`letters.notified_on`, migration `m0016`), không phụ thuộc công tắc nhắc viết vì
  chính người dùng đã hẹn ngày. Thư quá hạn hơn 7 ngày mà chưa báo thì thôi.
- Muốn nhắc chính xác từng phút hoặc qua thông báo đẩy: ADR mới.
