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
- Service worker (`apps/web/src/sw.js`) chỉ lưu khung app: không lưu phản hồi API, không lưu ảnh nhật ký. Tự viết khoảng
  60 dòng thay vì `vite-plugin-pwa`: thư viện đó kéo theo Workbox và hơn 200 gói cho đúng một việc là giữ file tĩnh.
- Mất mạng thì viết được trang hôm nay, trang cũ thì không mở được. Máy chỉ nhớ mã tài khoản đã băm, múi giờ và bộ biểu
  tượng; xóa khi đăng xuất hoặc phiên hết hạn.
- Có bản mới thì mời bấm "Tải lại", không tự tải lại vì người dùng có thể đang viết dở.
- Lời mời cài hiện ở cuối màn Hôm nay khi đã có ít nhất 3 trang gần đây, tắt được; Hồ sơ luôn có lối cài trên điện thoại.
  iPhone không cho web mở hộp cài nên chỉ từng bước bằng tay (chưa thử trên máy thật). Máy tính dùng nút cài sẵn có của
  trình duyệt.
- App cài từ Chrome dùng chung cookie với Chrome nên mở ra đã ở trong tài khoản sẵn có; web không tách riêng được. Lần mở
  đầu app hỏi "Tiếp tục với tài khoản này?" trước khi hiện nhật ký, cài lại thì hỏi lại (thêm 25/12/2026).
- Chưa làm thông báo đẩy; nhắc viết vẫn qua email (ADR 0008).

## Hệ quả

- Một bộ code cho web và app; cập nhật web là app cập nhật theo.
- App đã cài không có nút quay lại của trình duyệt: màn con nào cũng phải có nút quay lại riêng.
- Đăng nhập Google phải thử trên `jotly.io.vn` thật, vì API chỉ nhận origin đó.
