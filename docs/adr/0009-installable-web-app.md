# 0009. Jotly trên điện thoại: web cài được, sau đó Google Play

- Trạng thái: Chấp nhận
- Ngày: 23/12/2026
- Liên quan: Project_Specs.md mục 2.2 · Roadmap.md mục 2.2 · `apps/web/public/manifest.webmanifest`

## Bối cảnh

Nhật ký chủ yếu được mở trên điện thoại, nhưng Jotly chỉ chạy trong tab trình duyệt. Viết app riêng (React Native,
Kotlin) nghĩa là hai giao diện phải giữ khớp nhau, trong khi web đã dùng được từ 360 px.

## Quyết định

- **Đợt A:** web cài được từ trình duyệt (PWA), chạy toàn màn hình, mở được khi mất mạng.
- **Đợt B:** đưa lên Google Play bằng một lớp vỏ mở chính `jotly.io.vn` (Trusted Web Activity). Có ADR riêng khi thêm
  `apps/android`.
- Service worker (chưa có, làm ở PR sau) chỉ lưu khung app: không lưu phản hồi API, không lưu ảnh nhật ký.
- Chưa làm thông báo đẩy; nhắc viết vẫn qua email (ADR 0008).

## Hệ quả

- Một bộ code cho web và app; cập nhật web là app cập nhật theo.
- App đã cài không có nút quay lại của trình duyệt: màn con nào cũng phải có nút quay lại riêng.
- Đăng nhập Google phải thử trên `jotly.io.vn` thật, vì API chỉ nhận origin đó.
