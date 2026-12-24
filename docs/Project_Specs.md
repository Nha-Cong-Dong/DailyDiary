# Jotly – Đặc tả hệ thống

|                |                                                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phiên bản**  | 1.0 — mô tả hệ thống **hiện tại**                                                                                                                                                                             |
| **Cập nhật**   | 22/12/2026 |
| **Trạng thái** | Bản 1.0 (30/10/2026) chạy production tại `https://jotly.io.vn`. Bạn bè, sổ chung, thư gửi tương lai, "Ngày này năm trước", nhắc viết qua email đã merge vào `main` 22/12/2026 (PR #21–#23); phần nào đã lên production: mục 5.7. Việc chưa làm: [`Backlog.md`](Backlog.md) |
| **Liên quan**  | Bối cảnh, lộ trình, kiếm tiền: [`Roadmap.md`](Roadmap.md) · Tiến độ: [`MVP_Plan.md`](MVP_Plan.md) · Cây dự án: [`Project_Structure.md`](Project_Structure.md) · Quyết định kiến trúc: [`adr/`](adr/README.md) |

**Nguồn sự thật:** giới hạn số → [`shared/limits.json`](../shared/limits.json) (cấp `beta`); API →
`apps/web/src/api/openapi.json`; cấu hình → `apps/api/app/core/config.py`. Tài liệu này lệch với chúng thì chúng đúng.

## Mục lục

1. [Tóm tắt](#1-tóm-tắt) · 2. [Phạm vi](#2-phạm-vi) · 3. [Tính năng](#3-tính-năng) ·
4. [Yêu cầu phi tính năng](#4-yêu-cầu-phi-tính-năng) · 5. [Kiến trúc](#5-kiến-trúc) · 6. [Vận hành](#6-vận-hành) ·
7. [Việc còn mở](#7-việc-còn-mở)

---

## 1. Tóm tắt

**Jotly** (tên mã DailyDiary) — nhật ký cá nhân trên web, tiếng Việt: mỗi ngày một trang, chấm điểm tâm trạng 1–5 bằng
biểu tượng, thêm chữ, từ khóa, ảnh; nhìn lại qua dòng thời gian, lịch tháng, Year in Pixels; chia sẻ từng trang qua
link chỉ xem; và **sổ chung 1–1 với bạn bè** để hai người cùng ghi chép mỗi ngày. Đăng nhập Google.
Người dùng từ 16 tuổi.

|         |                                                                        |
| ------- | ---------------------------------------------------------------------- |
| Web     | `https://jotly.io.vn` — React SPA trên Cloudflare Pages                |
| API     | `https://api.jotly.io.vn` — FastAPI (Docker) trên Render (`render.yaml`) |
| Dữ liệu | MongoDB Atlas (Singapore) · ảnh: Cloudflare R2 · sao lưu: Backblaze B2 |

---

## 2. Phạm vi

### 2.1. Đang có

- Nhật ký cá nhân, một người dùng; mỗi ngày tối đa một trang.
- Web responsive: máy tính và điện thoại từ 360 px, sáng/tối. Giao diện theo canvas "Jotly Design System"
  (*Mực & giấy · Sổ tay · Sổ dán*); khi thiết kế và kế hoạch khác nhau thì theo thiết kế.
- Đăng nhập Google; chia sẻ một trang qua link chỉ xem (ADR 0005).
- Thùng rác, xóa toàn bộ dữ liệu, xóa tài khoản, góp ý, chính sách quyền riêng tư.
- Vận hành: hạn mức dung lượng, rate limit, tác vụ dọn dẹp, sao lưu/khôi phục.
- **Bạn bè và sổ chung 1–1** (ADR 0007): kết bạn bằng mã bạn, mỗi cặp một sổ chung đang hoạt động,
  mỗi người tối đa một mục mỗi ngày, chế độ cùng viết hoặc luân phiên, chuỗi và badge đồng bộ. **Nhật ký cá nhân
  không đổi**: không ai đọc được `entries` của người khác. Kế hoạch đầy đủ: [`Social_Plan.md`](Social_Plan.md).
- **Ngày này năm trước** (Dòng thời gian và Hôm nay) và **thư gửi tương lai**.
- **Nhắc viết qua email** (ADR 0008): giờ địa phương người dùng chọn, chỉ khi hôm đó chưa ghi, tối đa một thư/ngày; lâu không
  mở Jotly thì nhắc thưa dần (ngày 0–3, 7, 14, 30) rồi dừng.

### 2.2. Không có

- Nhật ký chung **nhiều hơn hai người** (nhóm, tổ chức — ADR 0007 M3, để giai đoạn sau), bình luận, theo dõi người
  khác, feed công khai, khám phá người lạ.
- Đăng nhập khác Google. Ngôn ngữ: giao diện web có tiếng Việt và tiếng Anh (ADR 0006); chính sách quyền riêng tư và email hệ thống chỉ có tiếng Việt.
- Theme, sticker, bộ biểu tượng mới; AI; thông báo đẩy (nhắc viết chỉ qua email, ADR 0008); ứng dụng desktop; thanh toán. (Cài web lên điện thoại và
  Google Play: đã đưa vào phạm vi, ADR 0009.)
- **Xuất dữ liệu** (bỏ 21/10/2026; Hồ sơ ghi rõ "Jotly không có tính năng xuất dữ liệu").
- Bắt lỗi (Sentry) và phân tích sự kiện (Umami): **tạm gỡ**, xem 4.7.

---

## 3. Tính năng

### 3.0. Màn hình

| Đường dẫn                                                | Màn                                                                                     | Đăng nhập |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------- |
| `/`                                                      | Trang chủ: giới thiệu (khách) · đã đăng nhập thì chuyển tới `/today`, trừ khi bấm logo (`/?landing`) | Không     |
| `/login`                                                 | Đăng nhập Google (+ "Đăng nhập thử" khi chạy dev)                                       | Không     |
| `/tai`                                                  | Trang tải: cài lên điện thoại, cài trên Windows, mã QR; mở từ Zalo, Facebook thì chỉ cách mở bằng trình duyệt | Không     |
| `/privacy`                                               | Chính sách quyền riêng tư                                                               | Không     |
| `/s/:token`                                              | Trang chia sẻ công khai                                                                 | Không     |
| `/r/:token` | Tắt nhắc viết từ link trong email (ADR 0008) | Không |
| `/onboarding`                                            | 3 bước lần đầu: tên → bộ biểu tượng → múi giờ + nhắc viết                               | Có        |
| `/today`                                                 | Viết trang hôm nay (tự lưu), 7 ngày qua, ngày này năm trước, hướng dẫn cho người mới: máy tính phóng vào từng chỗ, điện thoại giữ đúng cỡ màn và dời vùng sáng, ghi rõ vị trí (xem lại từ mục Ứng dụng ở Hồ sơ), lời mời cài lên màn hình chính trên điện thoại | Có        |
| `/day/:date` · `/day/:date/edit` · `/day/:date/backfill` | Xem một ngày · Sửa trang cũ · Ghi bù                                                    | Có        |
| `/timeline?m=YYYY-MM`                                    | Dòng thời gian + lịch + thống kê tháng                                                  | Có        |
| `/timeline/:month` | Cuốn sổ của một tháng đã qua: bìa vẽ từ điểm từng ngày, chuỗi, ngày vui gần nhất, ảnh, từ khóa; tháng này thì về `/timeline` | Có |
| `/pixels` · `/pixels?view=shelf&y=YYYY&m=M`              | Year in Pixels · Kệ sổ: mỗi tháng một gáy sổ, bấm để rút ra                             | Có        |
| `/search`                                                | Tìm kiếm                                                                                | Có        |
| `/profile` · `/profile/shares` · `/profile/letters` · `/profile/trash` | Hồ sơ & cài đặt · Trang đang chia sẻ · Thư gửi tương lai · Thùng rác | Có |
| `/social` | Mã bạn, bạn bè, lời mời, sổ chung (mở một cuốn sổ ngay trong màn này) | Có |
| `*`                                                      | 404 (khung app hoặc khung công khai tùy trạng thái đăng nhập)                           | –         |

### F-01. Viết nhật ký

| Trường           | Bắt buộc | Thông số                                                                            |
| ---------------- | -------- | ----------------------------------------------------------------------------------- |
| Điểm (main icon) | **Có**   | 1–5; hình theo bộ biểu tượng trong hồ sơ (12 bộ, mặc định `sprout`)                  |
| Sub icon         | Không    | 0–1 emoji trong 47 gợi ý (`shared/icons.json`)                                      |
| Cờ hiệu          | Không    | 8 màu có sẵn (`shared/flag_colors.json`) hoặc màu tự thêm (tối đa 8); lưu `#RRGGBB` |
| Tiêu đề          | Không    | ≤ 100 ký tự                                                                         |
| Nội dung         | Không    | ≤ 20.000 ký tự, văn bản thuần, Unicode NFC                                          |
| Từ khóa          | Không    | ≤ 10, mỗi từ 1–30 ký tự, không trùng                                                |
| Ảnh              | Không    | ≤ 10/ngày                                                                           |

- **"Đã ghi"** = có điểm. **Ngày được ghi:** hôm nay và trước đó theo múi giờ hồ sơ; ngày tương lai → 422.
- **Nhãn:** sửa lần cuối trong chính ngày đó (múi giờ người dùng) → "ghi đúng ngày", ngược lại → "cập nhật muộn".
- **Ba cách viết:** Hôm nay (tự lưu) · Ghi bù (ngày đã qua chưa có trang) · Sửa trang cũ (chỉ lưu nháp, lên máy chủ khi
  bấm "Lưu thay đổi"). Chấm điểm nhanh ở trang chủ và dòng thời gian.
- **Xóa** là xóa mềm: vào Thùng rác, khôi phục trong 30 ngày (`entry.restore_days`). Ghi lại vào ngày đã xóa mềm tạo
  trang mới thay bản cũ (ảnh cũ xóa ngay).
- **Ảnh:** chọn JPEG/PNG/HEIC/HEIF/WebP ≤ 10 MB; HEIC giải mã trên trình duyệt (WebAssembly). Trình duyệt nén: ảnh chính
  ≤ 1920 px, ≤ 1,5 MB; ảnh nhỏ ≤ 320 px, ≤ 200 KB; WebP 0,8 (JPEG khi không hỗ trợ WebP); **bỏ EXIF/GPS**; ảnh gốc không
  rời thiết bị. Kéo để sắp xếp; xóa ảnh là xóa trong kho.

### F-02. Dòng thời gian, lịch tháng, thống kê

- Theo tháng (tháng trên URL), mới nhất trước, 7 trang rồi "Xem thêm"; 1 request/tháng, mỗi trang 300 ký tự đầu + số ảnh.
- Lịch tháng: main icon, sub icon, màu cờ mỗi ngày; 1 request, không tải nội dung.
- Thống kê: ngày đã ghi / số ngày, điểm trung bình, phân bố 1–5, tổng ảnh, chuỗi ngày hiện tại và dài nhất (tính ở
  backend, vắt qua tháng), nhịp điểm (SVG/CSS).
- **Ghi bù** (trang tạo sau khi ngày đã qua) vẫn tô màu nhưng **không nối chuỗi**.
- Hôm nay chưa viết: lời mời + chấm điểm nhanh. Điện thoại: bấm ngày mở bảng xem nhanh.

### F-03. Year in Pixels

- 365/366 ô theo 12 tháng, tô theo điểm hoặc theo cờ (lựa chọn nhớ trên trình duyệt); ô trước ngày bắt đầu dùng là
  "trước khi dùng".
- 1 request/năm, vài KB (điểm là chuỗi 365/366 ký tự, `"0"` = chưa ghi). Chỉ chọn năm có dữ liệu. Bấm ô để xem nhanh.
- **Kệ sổ** (cách xem thứ hai): mỗi tháng một gáy sổ, càng nhiều trang càng dày; tháng này là "Đang viết", hết tháng mới đóng bìa.
  Đầu tháng (7 ngày) màn Hôm nay báo cuốn tháng trước nếu có trang; đã mở hoặc "Để sau" chỉ nhớ trên trình duyệt.
  Trang tổng kết không nhắc ngày điểm thấp. **Lưu ảnh bìa** (tháng có ít nhất một trang): ba khổ 4:5, 9:16, vuông; có tên tháng và số trang hoặc chỉ hoa văn.
  Ảnh vẽ bằng canvas ngay trên máy, luôn theo màu sáng, không chứa chữ từ nhật ký và không gửi lên máy chủ; nút Chia sẻ chỉ hiện khi
  trình duyệt chia sẻ được file. Ảnh kệ cả năm: chưa làm.

### F-04. Đăng nhập và hồ sơ

- Google OIDC (`openid email profile`), chỉ nhận email đã xác minh; OAuth ở chế độ **In production**, thương hiệu đã xác minh (30/10/2026).
- Phiên 30 ngày, tự gia hạn; đăng xuất hủy phiên ngay.
- Hồ sơ: ảnh đại diện (mặc định link ảnh Google; cho tải ảnh riêng — cắt vuông 256 px, nén ≤ 2 MB — hoặc gỡ), tên
  1–50 ký tự, múi giờ IANA (đổi chỉ áp dụng cho ngày sau đó), bộ biểu tượng (áp cho **mọi ngày**), màu cờ riêng,
  giao diện sáng/tối/theo hệ thống. Kèm: dung lượng ảnh, Thùng rác, Trang đang chia sẻ, Góp ý, xóa dữ liệu/tài khoản.

### F-05. Tìm kiếm

- Trong tiêu đề, nội dung, từ khóa; khớp chuỗi con, không phân biệt hoa thường. Gõ không dấu → so không dấu; gõ có dấu
  → so đúng dấu.
- Lọc: điểm (nhiều mức), khoảng thời gian (tháng này / 3 tháng / năm nay / mọi lúc — mặc định), có ảnh.
- Kết quả: tiêu đề + đoạn trích tô sáng; 6 từ khóa hay dùng. Tìm sau 300 ms ngừng gõ; 30 kết quả/lần, "Xem thêm" theo
  con trỏ. Từ khóa tìm kiếm không lên URL, không ghi log.

### F-06. Tự động lưu

- Nháp vào IndexedDB sau **1 s** ngừng gõ; lên máy chủ sau **4 s**, khi rời trang/chuyển tab; chỉ gửi khi khác bản đã lưu.
- Trạng thái: Đang lưu / Đã lưu / Chưa đồng bộ. Lỗi tạm thời: thử lại 2, 4, 8… s (tối đa 60 s), thử ngay khi có mạng.
- Xung đột: gửi kèm `updated_at` đã biết; máy chủ mới hơn (409) → hỏi giữ bản nào.
- Nháp gắn người dùng (băm email); xóa khi đã đồng bộ, đăng xuất, xóa dữ liệu/tài khoản.
- Mở app khi mất mạng (ADR 0009): trang hôm nay chấm điểm, viết tiêu đề và nội dung được, giữ vào kho nháp ngay từng thay
  đổi; màn khác báo cần có mạng. Lần mở có mạng kế tiếp tự gửi, kể cả nháp của ngày trước. Ngày đó đã có bản khác thì
  không ghi đè: hỏi giữ bản nào. Trang gửi sang ngày sau tính là cập nhật muộn, không nối chuỗi.

### F-07. Thùng rác, xóa dữ liệu, xóa tài khoản

- **Thùng rác:** trang đã xóa trong 30 ngày, khôi phục từng trang; quá hạn → `purge_trash` xóa hẳn (ảnh → link → trang).
- **Xóa toàn bộ dữ liệu:** gõ `XÓA`; xóa mọi trang (cả thùng rác), ảnh nhật ký, link chia sẻ; giữ tài khoản, cài đặt,
  ảnh đại diện, góp ý, thư, bạn bè, sổ chung và ảnh sổ chung.
- **Xóa tài khoản:** gõ đúng email; chỉ khi đăng nhập **trong 10 phút** (quá → 403 `REAUTH_REQUIRED`, có nút đăng nhập
  lại). Đăng xuất mọi thiết bị, xóa nhật ký, ảnh, ảnh đại diện, link, hồ sơ, phiên; kho dọn trong nền, dở dang thì
  `purge_accounts` làm nốt (đang dọn → đăng nhập báo "đang chờ xóa", 403 `ACCOUNT_DELETED`). Góp ý giữ nội dung, **ẩn
  danh**. Gửi email xác nhận (chỉ số lượng). Đăng nhập lại → tài khoản mới, trống.
- `deletion_log` chỉ ghi loại thao tác, thời điểm, số lượng — không `user_id`, email, nội dung.
- Bản sao lưu giữ 7 ngày: dữ liệu đã xóa có thể còn trong sao lưu tối đa 7 ngày, không dùng để khôi phục.

### F-09. Góp ý

Form từ Hồ sơ và menu tài khoản, ≤ 2.000 ký tự. Lưu `feedback` rồi gửi email về `FEEDBACK_TO_EMAIL` trong nền (kèm tên +
email người gửi, Reply-To = người gửi; form ghi rõ). Gửi thư lỗi không làm hỏng request (`emailed_at` = null).

### F-10. Chia sẻ một trang

- Mỗi ngày tối đa một link; người nhận chỉ xem, không cần đăng nhập. Chọn từng phần: tên, điểm, sub icon, cờ, tiêu đề,
  nội dung, từ khóa, từng ảnh; **ngày luôn hiện**, phải bật ít nhất một phần khác. Đổi lưu ngay.
- Tắt link = thu hồi vĩnh viễn; bật lại tạo token mới; link không có hạn dùng.
- Link tắt, trang xóa mềm, token sai, tài khoản đã xóa → cùng màn "Trang này không mở được" (404 chung).
- Trang công khai: rate limit theo IP, `noindex`, `no-store`, `no-referrer`; không lộ email/`user_id`/id nội bộ; ảnh qua
  link ký 1 giờ; token không ghi log.

### F-11. Bạn bè và sổ chung

Giai đoạn 1 và 2 của ADR 0007. Kế hoạch: [`Social_Plan.md`](Social_Plan.md).

**Bạn bè**

- Mỗi tài khoản có **mã bạn** 10 ký tự (bảng chữ không nhầm), **xoay được** bất cứ lúc nào → mã cũ chết ngay. Không
  tìm bạn theo email.
- Gửi mã → **yêu cầu** → người nhận **chấp nhận** → thành bạn. Yêu cầu chờ quá 30 ngày thì hết hạn. Không có tự động
  kết bạn.
- Danh sách bạn và thẻ sổ hiện **lần hoạt động** gần nhất của người kia (ghi theo request, tối đa 60 giây một lần;
  làm tròn mốc 5 phút, từ 60 phút hiện giờ hoặc ngày).
- **Hủy kết bạn**: kết thúc sổ đang hoạt động (giữ dữ liệu) và hủy lời mời mở sổ đang chờ.

**Sổ chung 1–1**

- Thành bạn **không** tự sinh sổ: một người gửi **lời mời mở sổ**, người kia chấp nhận mới tạo sổ.
- Mỗi cặp tối đa một sổ **đang hoạt động** và 2 sổ tổng cộng (`shared.journals_per_pair_max`); mở lại sau khi kết
  thúc là sổ mới (`generation` + 1).
- **Mỗi người mỗi ngày tối đa một mục** (cùng bất biến "một ngày một trang" của `entries`).
- Mục chung nhẹ hơn trang nhật ký: **bắt buộc có điểm** 1–5; tiêu đề ≤ 60, nội dung ≤ 500 ký tự, ≤ 2 ảnh; có thể có
  sub icon và cờ hiệu; không có từ khóa. Sửa gửi kèm `updated_at` (409 khi xung đột).
- `entry_date` là ngày địa phương **của người viết**; ghi bù vẫn hiện trong sổ nhưng **không** nối chuỗi.
- **Chuỗi**: ngày nào sổ có ít nhất một mục của một trong hai người; đếm lùi từ "hôm nay" theo **múi giờ người xem**
  (hai bên có thể thấy lệch 1 ngày). **Badge đồng bộ**: số ngày cả hai cùng có mục. Mốc 30/100 ngày hiện ở giao diện.
- **Chế độ luân phiên** (tùy chọn, ai cũng bật/tắt được khi sổ đang hoạt động): mỗi ngày một người, đổi theo chẵn/lẻ
  từ ngày tạo sổ (UTC); sai lượt không tạo được mục mới (`TURN_NOT_YOURS`), sửa/xóa mục cũ của mình vẫn được.
- **Kết thúc sổ**: ai cũng bấm được, hiệu lực tức thì, không xóa gì. Mỗi người chỉ còn thấy **mục của chính mình**;
  không viết thêm được. Kết thúc sổ không hủy kết bạn.
- Ảnh nằm dưới tiền tố `{user_id}/shared/`; người kia xem qua link ký 1 giờ. Xóa mục là xóa mềm; **chưa có** khôi
  phục; `purge_trash` xóa hẳn sau `entry.restore_days` của người viết. Ảnh tính vào hạn mức dung lượng của người viết;
  sổ đã kết thúc không nhận thêm ảnh.
- Trần theo cấp tài khoản (`limits.json`, mục `shared`): **20 bạn, 10 sổ chung**.

**Riêng tư**

- Nhật ký cá nhân (`entries`) **không ai trong sổ chung thấy**.
- Mọi truy vấn chéo người dùng đi qua quan hệ đã chấp nhận; tài nguyên không thuộc người dùng → 404.
- `author_id` lấy từ phiên, không lấy từ body. Mã bạn, nội dung mục chung không ghi log.
- Xóa tài khoản xóa mục mình viết, quan hệ, lời mời và ảnh `shared/`; sổ còn người đồng sổ chuyển sang đã kết thúc,
  không còn ai thì xóa. `deletion_log` loại `"social"` chỉ ghi loại, thời điểm, số lượng.
- Lần hoạt động chỉ hiện ở danh sách bạn và thẻ sổ **đang hoạt động**.

### F-12. Ngày này năm trước, thư gửi tương lai

- **Ngày này năm trước:** thẻ ở Dòng thời gian, chỉ hiện khi có trang đúng ngày này năm ngoái (29/2 → 28/2); mở sang
  trang ngày đó.
- **Thư gửi tương lai** (`/profile/letters`): chỉ chữ (độ dài tối đa như nội dung nhật ký), hẹn mở sau hôm nay, **tối
  đa 1 thư mỗi ngày**. Trước ngày hẹn API không trả nội dung; "đến hạn" tính theo múi giờ hồ sơ lúc đọc; tới ngày
  mở thì báo một email (từ 8 giờ sáng địa phương, không chứa nội dung) và một thẻ ở màn Hôm nay. Xóa là xóa hẳn. Xóa tài khoản xóa thư; **Xóa toàn bộ dữ liệu hiện giữ lại thư**.

---

## 4. Yêu cầu phi tính năng

### 4.1. Bảo mật và quyền riêng tư

| Yêu cầu    | Thông số                                                                                                                                                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kết nối    | HTTPS bắt buộc; HSTS 1 năm (`includeSubDomains`) ở web (`_headers`) và API (middleware, chỉ production)                                                                                                                      |
| Header     | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` (trang chia sẻ: `no-referrer`); web thêm `Permissions-Policy` và CSP (đang **Report-Only**)                   |
| Phân quyền | Mọi truy vấn lọc `user_id` từ phiên; bộ lọc/lệnh cập nhật dựng từ trường đã kiểm tra kiểu (chặn `$ne`, `$where`); tài nguyên không thuộc người dùng → 404; test truy cập chéo cho mọi endpoint                               |
| Phiên      | `dd_session` ngẫu nhiên (`HttpOnly`, `Secure`, `SameSite=Lax`), DB chỉ lưu SHA-256; CSRF: `Origin` + `X-CSRF-Token` khớp cookie `dd_csrf` (ADR 0002). Web và API cùng tên miền gốc (`io.vn` trong Public Suffix List), cookie `Domain=jotly.io.vn` (`COOKIE_DOMAIN`)        |
| Ảnh        | Kho riêng tư; khóa bắt đầu `user_id/`; link xem 1 giờ, link tải lên 5 phút                                                                                                                                                   |
| Log        | Mã người dùng nội bộ, phương thức, đường dẫn (bỏ query, che token chia sẻ), mã trạng thái, thời gian. **Không**: tiêu đề, nội dung, từ khóa, ảnh, IP, user agent, body. Giữ 14–30 ngày                                       |
| Quyền DB   | User API/tác vụ chỉ `readWrite@dailydiary` (không sửa validator); migration bằng user riêng `dbAdmin` + `readWrite`                                                                                                          |
| Bí mật     | Chỉ trong `apps/api/.env.prod` trên máy chạy API, GitHub Secrets, hoặc `.env` bị `.gitignore`; production từ chối khởi động khi thiếu `SESSION_SECRET` hoặc bật `DEV_LOGIN`; `/docs`, `/redoc`, `/openapi.json` tắt ở production                                       |
| Pháp lý    | `/privacy` liệt kê dữ liệu, cookie, log, nhà cung cấp, thời gian lưu, quyền người dùng — đúng với code. **Chưa rà soát pháp lý** (yêu cầu và việc cần làm: [`LAW.md`](LAW.md); gồm chuyển dữ liệu ra nước ngoài: Singapore, Canada) — bắt buộc trước khi ra mắt công khai |
| Xã hội     | Bạn bè và sổ chung 1–1 (ADR 0007): nhật ký cá nhân **không ai** trong sổ thấy; bạn chỉ thấy mục **bạn gửi vào sổ chung** và mục của người kia **khi sổ còn active**; kết thúc sổ = mất quyền xem của bên kia (không xóa dữ liệu của mình); tìm bạn bằng **mã bạn** (xoay được), **không** tìm theo email; mã bạn và nội dung mục chung không ghi log; rà soát pháp lý (chuyển dữ liệu xuyên biên) phải xong **trước khi mở rộng ra ngoài nhóm beta** |

### 4.2. Toàn vẹn dữ liệu

| Yêu cầu       | Thông số                                                                                 |
| ------------- | ---------------------------------------------------------------------------------------- |
| Sao lưu DB    | 8 giờ một lần (3 bản/ngày) sang kho khác nhà cung cấp; giữ 21 bản (7 ngày)               |
| Sao lưu ảnh   | Hằng ngày, chép tăng dần; bản sao của ảnh đã xóa giữ tối đa 7 ngày                       |
| Khôi phục     | `restore_db` vào DB khác; thử khôi phục hằng tháng                                       |
| Thời gian     | `entry_date` = ngày địa phương `YYYY-MM-DD`; mọi mốc khác UTC                            |
| Xóa mềm       | 30 ngày rồi xóa hẳn kèm ảnh                                                              |
| Ghi đồng thời | Mỗi ngày một document, ghi nguyên tử; xung đột bằng `updated_at`; ảnh dùng khóa lạc quan |

### 4.3. Hiệu năng

| Chỉ số              | Mục tiêu                | Hiện trạng (24/10/2026, Lighthouse mobile, local qua HTTP/2) |
| ------------------- | ----------------------- | ------------------------------------------------------------ |
| LCP                 | < 2,5 s                 | 2,3–3,1 s tùy màn — chưa đạt hết; đo lại trên production     |
| INP                 | < 200 ms                | TBT < 100 ms                                                 |
| CLS                 | < 0,1                   | ≤ 0,02                                                       |
| API đọc/ghi nhật ký | p95 < 500 ms            | Chưa đo trên production                                      |
| Tải 1 ảnh đã nén    | < 5 s, mạng bình thường | –                                                            |
| Thời gian hoạt động | ~99%                    | Phụ thuộc Render; gói miễn phí ngủ sau 15 phút vắng người |

Đã áp dụng: tải lười mọi màn; gọi `/me` ngay khi mở app; loader tải trước dữ liệu của màn song song với chunk; font tự
host đã cắt (tiếng Việt + Latin), preload font tiêu đề và chữ thường; cache `/assets/*` 1 năm.

### 4.4. Rate limit

Trần chống lạm dụng (`shared/limits.json`). Vượt → 429 + `Retry-After`. Đếm trong bộ nhớ tiến trình (`memory://`): chỉ
đúng với một tiến trình; nhiều worker/instance → Redis.

| Nhóm            | Áp cho                                                           | Giới hạn         | Theo  |
| --------------- | ---------------------------------------------------------------- | ---------------- | ----- |
| `autosave`      | `PUT /entries/{date}`                                            | 20/phút          | người |
| `read`          | Đọc dữ liệu                                                      | 30/phút          | người |
| `me`            | `GET /me`                                                        | 120/phút         | người |
| `profile`       | Sửa hồ sơ (`PATCH /me`)                                          | 10/10 giây, 40/phút | người |
| `write`         | Xóa/khôi phục trang, xóa/sắp xếp ảnh, bật/tắt chia sẻ            | 10/phút          | người |
| `photo_upload`  | Xin URL + xác nhận ảnh nhật ký                                   | 10/phút, 50/ngày | người |
| `avatar_upload` | Xin URL ảnh đại diện                                             | 5/phút, 20/ngày  | người |
| `search`        | Tìm kiếm                                                         | 60/phút          | người |
| `feedback`      | Gửi góp ý                                                        | 5/phút, 20/ngày  | người |
| `destructive`   | Xóa toàn bộ dữ liệu, xóa tài khoản                               | 3/phút, 10/ngày  | người |
| `friend_request` | Gửi yêu cầu kết bạn (thêm 20/giờ theo IP)                       | 10/ngày          | người |
| `journal_invite` | Mời mở sổ chung                                                 | 10/ngày          | người |
| `journal_read`  | Đọc chi tiết sổ chung và mục chung                               | 60/phút          | người |
| `journal_write` | Viết mục chung                                                   | 40/ngày          | người |
| `login`         | Đăng nhập                                                        | 5/phút           | IP    |
| `logout`        | Đăng xuất                                                        | 20/phút          | IP    |
| `share_view`    | Trang chia sẻ công khai                                          | 60/phút          | IP    |

### 4.5. Dung lượng

- 500 MB/người (cấp `beta`); cảnh báo từ 80% ở Hồ sơ và ô tải ảnh; hết thì chặn tải ảnh (`STORAGE_QUOTA`).
- Tính ảnh chính + ảnh nhỏ của mọi trang, kể cả thùng rác, và ảnh trong sổ chung; không tính ảnh đại diện.
- Gói hạ tầng hiện tại: Atlas M0 512 MB, R2 10 GB miễn phí, B2 10 GB miễn phí — theo dõi hằng tuần.

### 4.6. Tương thích

Chrome, Edge, Firefox, Safari bản mới trên máy tính; trình duyệt điện thoại từ 360 px. Font: Commissioner biến thiên
(toàn bộ giao diện, tiêu đề dùng trục FLAR), Young Serif (chỉ chữ "Jotly" trong logo).

**Logo** (từ 22/12/2026): mầm cây chữ J, thân mực, lá đào và lá sage (`components/layout/Logo.tsx`). Favicon và biểu
tượng app đặt trên nền oải hương (`apps/web/public/`).

### 4.7. Theo dõi và đo lường — tạm gỡ

Sentry (bắt lỗi) và Umami (phân tích, không cookie) đã làm ở Bước 13 rồi gỡ khỏi code (24/10/2026); thêm lại từ commit
`dd35f04` và **cập nhật `/privacy` cùng lúc**. Quy tắc khi thêm lại:
- Sự kiện: `login`, `entry_created`, `entry_updated`, `photo_uploaded`, `calendar_viewed`, `pixels_viewed`, `search_used`;
  tắt hẳn khi chưa đặt DSN/script.
- Sentry: chỉ loại lỗi, stack (không biến cục bộ), URL bỏ query và che token, mã người dùng nội bộ; không body, query,
  cookie, header (trừ user-agent), breadcrumb click/gõ phím/console; backend bỏ thông điệp lỗi; React v11 phải tắt từng
  mục `dataCollection`.
- Umami: pageview đường dẫn đã làm sạch (`/s/:token`, ngày → `:date`); props chỉ boolean/giá trị liệt kê; `login` = lần
  đầu `/me` thành công trong tab; `entry_updated` ≤ 1 lần/30 phút/trang.
- CSP phải cho phép host của Sentry và Umami.

---

## 5. Kiến trúc

### 5.1. Sơ đồ

```mermaid
flowchart LR
    U[Trình duyệt] -->|HTTPS| FE["Web — Cloudflare Pages<br/>jotly.io.vn"]
    U -->|"cookie phiên + CSRF"| API["API — FastAPI, Render<br/>api.jotly.io.vn"]
    U -->|"presigned PUT/GET"| R2[("Kho ảnh<br/>Cloudflare R2")]
    U --- IDB[(IndexedDB<br/>bản nháp)]
    API -->|OIDC| G[Google]
    API --> DB[("MongoDB Atlas<br/>dailydiary")]
    API -->|ký URL, kiểm tra ảnh| R2
    API -->|SMTP| MAIL[Gmail]
    JOB["Tác vụ — GitHub Actions<br/>mỗi giờ"] --> DB
    JOB --> R2
    JOB --> B2[("Sao lưu<br/>Backblaze B2")]
```

### 5.2. Công nghệ

| Phần                 | Công nghệ                                                                                                                                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web (`apps/web`)     | TypeScript 5.9, React 19, Vite 8, React Router 8 (data router, tải lười, loader tải trước), TanStack Query 5, `openapi-fetch` + kiểu sinh từ OpenAPI, Tailwind CSS 4 + shadcn/ui (Radix, CSS chép vào dự án — ADR 0003), Lucide, `date-fns(-tz)`, `browser-image-compression`, `heic-to`, `idb`; biểu đồ vẽ SVG/CSS |
| API (`apps/api`)     | Python 3.12 (uv), FastAPI 0.143, Uvicorn, Pydantic v2 + pydantic-settings, PyMongo async (ADR 0001), Authlib (Google OIDC), slowapi, boto3 (S3), `smtplib`                                                                                                                                                          |
| Kiểm thử, chất lượng | pytest + httpx trên MongoDB thật, Vitest + Testing Library, Playwright (máy tính + 360 px), ruff, oxlint, `tsc`                                                                                                                                                                                                     |
| Hạ tầng              | Render (API, Docker) · Cloudflare Pages (Direct Upload), DNS, R2 · MongoDB Atlas M0 (Singapore, cluster `cluster0.auszmkf`) · Backblaze B2 · GitHub Actions (CI + cron) · Gmail SMTP                                                                                                                                    |
| Local                | Windows, uv, Docker Compose: MongoDB 8.0, MinIO (+ bucket ảnh và sao lưu), Mailpit                                                                                                                                                                                                                                  |

### 5.3. Cấu trúc repo

Monorepo: `apps/api`, `apps/web`, `shared/` (giới hạn + danh mục dùng chung), `docs/`, `.github/workflows/`. Cây đầy đủ và
khung ban đầu: [`Project_Structure.md`](Project_Structure.md) (nguồn duy nhất, ADR 0004).

- API: `routers/` (nhận request) → `services/` (nghiệp vụ + truy vấn, tham số đầu `user_id`) → MongoDB; `schemas/`
  (Pydantic), `core/` (cấu hình, bảo mật, log, rate limit, kho, email), `db/` (client, migration), `jobs/` (tác vụ).
- Web: `routes/` (màn, mỏng) ghép từ `features/` (mỗi tính năng một thư mục, không import lẫn nhau), dùng `components/`
  và `lib/`.

### 5.4. Mô hình dữ liệu (MongoDB, DB `dailydiary`)

- Một trang = một document; từ khóa và ảnh (≤ 10) nhúng bên trong → đọc/ghi một ngày là thao tác nguyên tử.
- `_id`/khóa tham chiếu là UUID (BSON subtype 4); thời gian BSON date UTC; `entry_date` là **chuỗi** `"YYYY-MM-DD"`.
- Không transaction nhiều document; xóa tài khoản viết theo thứ tự, chạy lại được.
- Validator `$jsonSchema` kiểm tra cấu trúc; giới hạn độ dài/số lượng kiểm tra ở backend theo `limits.json`.
- Migration `python -m app.db.migrate`: chỉ tiến, chạy lại an toàn, lịch sử trong `_migrations` — code có **0001–0016**;
  **production mới chạy 0001–0009** (log `backup_db` 22/12/2026), tiếp theo là 0010–0016: [`Backlog.md`](Backlog.md) mục 1.

```
users
  _id uuid · google_sub string UNIQUE · email string (cập nhật mỗi lần đăng nhập)
  display_name string 1..50 · avatar_url string|null (link Google) · avatar_key string|null ("{user_id}/avatar/{id}.webp|jpg")
  timezone string (IANA) · icon_set_id string · onboarded_at date|null · custom_flag_colors ["#RRGGBB"] (≤ 8)
  friend_code string UNIQUE sparse (mã bạn, 10 ký tự, xoay được)  -- ADR 0007
  account_tier "beta"|"free"|"premium" · joined_at date · deleted_at date|null (đang chờ xóa → chặn đăng nhập)
  last_active date|null (ghi theo request, tối đa 60 giây một lần; bạn bè thấy được)
  reminder_hour int 0..23|null INDEX sparse (giờ địa phương nhắc viết; null = tắt) · reminder_sent_on "YYYY-MM-DD"|null · reminder_token string UNIQUE partial (link tắt nhắc trong thư)  -- ADR 0008

user_sessions                                  -- cookie dd_session
  _id binary (SHA-256 token; không lưu token, IP, user agent) · user_id uuid INDEX · created_at date
  expires_at date TTL (30 ngày, tự gia hạn)

entries                                        -- 1 document = 1 ngày
  _id uuid · user_id uuid · entry_date "YYYY-MM-DD" · score int 1..5 · sub_icon string|null · flag_color "#RRGGBB"|null
  title string|null (≤ 100) · content string|null (≤ 20.000) · title_norm, content_norm (chữ thường, không dấu)
  keywords [{keyword, norm}] (≤ 10)
  photos [{id uuid, storage_key, thumb_key, width, height, size_bytes, position 0..9, created_at}]
        -- key "{user_id}/YYYY/MM/DD/{id}[_thumb].webp|jpg"; đổi ảnh không đổi updated_at
  created_at, updated_at · deleted_at date|null (xóa mềm)
  UNIQUE (user_id, entry_date) · INDEX (user_id, entry_date), (user_id, keywords.norm, entry_date), (user_id, photos.id)
  INDEX (deleted_at) chỉ trang đã xóa mềm

share_links                                    -- tắt link = xóa document
  _id uuid · user_id · entry_date · token string UNIQUE (16 byte ngẫu nhiên, lưu gốc, không ghi log)
  show_name, show_score, show_sub_icon, show_flag, show_title, show_content, show_keywords bool · photo_ids [uuid]
  created_at, updated_at · UNIQUE (user_id, entry_date)

feedback       _id, user_id, message, created_at, emailed_at date|null, anonymized bool (tùy chọn)
deletion_log   _id, kind ("journal"|"account"|"trash"|"social"), at, pages, photos, share_links,
               feedback_anonymized; loại "social" thêm journals, shared_entries, friendships, journal_invites
               — không có user_id/email/nội dung (validator chặn trường lạ) · INDEX (at)
user_items     _id, user_id, item_id, source, acquired_at · UNIQUE (user_id, item_id) — chưa dùng

shared_journals -- ADR 0007 (sổ chung; M1: scope "pair")
  _id uuid · scope "pair"|"group" · mode "together"|"alternating" · status "active"|"ended"
  member_key string (hai uuid đã sắp xếp, "uuidA|uuidB") · members [{user_id, role, joined_at}]
  created_by uuid · created_at, updated_at · ended_at date|null
  generation int (cuốn thứ mấy của cặp)
  UNIQUE (member_key, generation) khi scope "pair" (partial) · INDEX (members.user_id), (status, created_at desc)

shared_entries  -- ADR 0007 (một mục = một người, một ngày, trong một sổ)
  _id uuid · journal_id uuid · author_id uuid (thành viên của sổ)
  entry_date "YYYY-MM-DD" (ngày của người viết) · score int 1..5 (bắt buộc)
  title string|null (≤ 60) · content string|null (≤ 500) · sub_icon, flag_color (như entries)
  photos [{id, storage_key, thumb_key, width, height, size_bytes, position, created_at}] (≤ 2)
        -- key "{user_id}/shared/{id}[_thumb].webp|jpg"
  created_at, updated_at · deleted_at date|null
  UNIQUE (journal_id, author_id, entry_date) · INDEX (journal_id, entry_date desc), (journal_id, author_id, entry_date desc)

friendships     -- ADR 0007 (yêu cầu kết bạn)
  _id uuid · requester_id, addressee_id uuid · status "pending"|"accepted"|"declined"|"ended"
  journal_id uuid|null (sổ gần nhất của cặp) · created_at, responded_at date|null
  INDEX (addressee_id, status), (requester_id), (status, created_at desc)

journal_requests -- lời mời mở sổ chung
  _id uuid · requester_id, addressee_id uuid · status "pending"|"accepted"|"declined"
  journal_id uuid|null · created_at, responded_at date|null
  UNIQUE (requester_id, addressee_id) khi đang chờ · INDEX (addressee_id, status), (requester_id)

letters         -- thư gửi tương lai
  _id uuid · user_id uuid · content string · reveal_date, authored_date "YYYY-MM-DD" · created_at date
  notified_on "YYYY-MM-DD"? (đã gửi email báo tới ngày mở)
  UNIQUE (user_id, authored_date) · INDEX (user_id, reveal_date), (reveal_date)
```

### 5.5. API

Request ghi có cookie phiên phải kèm `Origin` hợp lệ + `X-CSRF-Token`. Lỗi: `{"error": {"code", "message"}}` — 401 chưa
đăng nhập · 403 `CSRF_FAILED` / `REAUTH_REQUIRED` / `ACCOUNT_DELETED` · 404 không có hoặc không thuộc người dùng · 409 xung
đột · 422 dữ liệu sai · 429 vượt giới hạn · 503 `STORAGE_UNAVAILABLE`. Danh sách đầy đủ kiểu dữ liệu: `openapi.json`.

| Nhóm      | Phương thức        | Đường dẫn                                      | Mô tả                                                                   |
| --------- | ------------------ | ---------------------------------------------- | ----------------------------------------------------------------------- |
| Hệ thống  | GET                | `/health`                                      | API + DB, không cần đăng nhập                                           |
| Đăng nhập | GET                | `/auth/google/login?tz=&next=`                 | Sang Google; `next` chỉ nhận `/profile`                                 |
|           | GET                | `/auth/google/callback`                        | Tạo/cập nhật người dùng, đặt cookie phiên                               |
|           | POST               | `/auth/logout`                                 | Hủy phiên                                                               |
|           | POST               | `/auth/dev-login`                              | Chỉ local/test khi `DEV_LOGIN`, không có trong OpenAPI                  |
| Hồ sơ     | GET / PATCH        | `/me`                                          | Lấy / sửa tên, ảnh đại diện, múi giờ, bộ biểu tượng, màu cờ, giờ nhắc viết, onboarding |
|           | POST               | `/me/avatar/upload-url`                        | Presigned URL ảnh đại diện                                              |
|           | GET                | `/me/data-summary`                             | Số trang/ảnh/link; dung lượng đã dùng, hạn mức, ngưỡng cảnh báo         |
|           | DELETE             | `/me`                                          | Xóa tài khoản `{confirm_email}`                                         |
| Nhật ký   | GET                | `/entries?month=YYYY-MM`                       | Các trang của tháng                                                     |
|           | GET / PUT / DELETE | `/entries/{date}`                              | Đọc / tạo-cập nhật (kèm `updated_at`) / xóa mềm                         |
|           | POST               | `/entries/{date}/restore`                      | Khôi phục                                                               |
|           | GET                | `/entries/trash`                               | Thùng rác                                                               |
|           | DELETE             | `/entries`                                     | Xóa toàn bộ dữ liệu `{confirm: "XÓA"}`                                  |
| Ảnh       | POST               | `/entries/{date}/photos/upload-url`            | 2 presigned PUT (ảnh chính + nhỏ)                                       |
|           | POST               | `/entries/{date}/photos`                       | Xác nhận ảnh                                                            |
|           | PATCH              | `/entries/{date}/photos/order`                 | Sắp xếp                                                                 |
|           | DELETE             | `/photos/{id}`                                 | Xóa ảnh                                                                 |
| Tổng hợp  | GET                | `/calendar/{year}/{month}`                     | Lịch + thống kê + chuỗi ngày                                            |
|           | GET                | `/pixels/{year}`                               | Year in Pixels dạng gọn                                                 |
| Tìm kiếm  | GET                | `/search?q=&score=&period=&has_photo=&cursor=` | Đoạn trích, `matched`, `total`, `next_cursor`                           |
|           | GET                | `/keywords/top` · `/sub-icons/top`             | Từ khóa / sub icon hay dùng                                             |
| Chia sẻ   | GET / PUT / DELETE | `/entries/{date}/share`                        | Xem / bật-chỉnh / tắt link                                              |
|           | GET                | `/shares`                                      | Trang đang chia sẻ                                                      |
|           | GET                | `/public/shares/{token}`                       | Trang công khai                                                         |
| Bạn bè   | GET                | `/friends` · `/friends/requests`               | Danh sách bạn · yêu cầu đến/đi                                           |
|           | POST               | `/friends/requests`                            | Gửi yêu cầu kết bạn `{code}`                                            |
|           | POST               | `/friends/requests/{id}/accept` · `/decline`   | Chấp nhận (thành bạn) · từ chối                                         |
|           | POST               | `/friends/{friend_id}/journal-invite`          | Mời mở sổ chung                                                         |
|           | DELETE             | `/friends/{friend_id}/friendship`              | Hủy kết bạn                                                             |
|           | DELETE             | `/friends/{journal_id}`                        | Kết thúc sổ chung                                                       |
|           | GET                | `/me/friend-code`                              | Mã bạn của tôi                                                           |
|           | POST               | `/me/friend-code/rotate`                       | Xoay mã bạn                                                             |
| Sổ chung  | GET                | `/journals/invites`                            | Lời mời mở sổ đến/đi                                                    |
|           | POST               | `/journals/invites/{id}/accept` · `/decline`   | Chấp nhận (tạo sổ) · từ chối                                            |
|           | POST               | `/journals/{id}/mode`                          | Cùng viết / luân phiên                                                  |
|           | GET                | `/journals` · `/journals/{id}`                 | Các sổ của tôi · chi tiết (chuỗi, badge đồng bộ)                        |
|           | GET                | `/journals/{id}/entries`                       | Mục của cả hai, `?cursor=`                                               |
|           | PUT / DELETE       | `/journals/{id}/entries/{date}`                | Viết mục của **tôi** · xóa mềm                                          |
|           | POST               | `/journals/{id}/photos/upload-url` · `/photos` | Presigned URL ảnh · xác nhận ảnh                                         |
|           | PATCH              | `/journals/{id}/photos/order`                  | Sắp xếp ảnh                                                             |
| Thư       | GET / POST         | `/letters`                                     | Danh sách (thư niêm phong không trả nội dung) · viết thư                |
|           | DELETE             | `/letters/{id}`                                | Xóa thư                                                                 |
| Nhắc viết | POST | `/public/reminders/{token}/off` | Tắt nhắc viết từ email, không cần đăng nhập (ADR 0008) |
| Góp ý     | POST               | `/feedback`                                    | Lưu rồi gửi email trong nền                                             |

### 5.6. Luồng chính

**Mở app:** tải gói đầu → có cookie `dd_csrf` thì gọi `/me` ngay → router tải chunk của màn, loader tải trước dữ liệu
(trang hôm nay, lịch tháng…) khi `/me` về → 401 về trang chủ/đăng nhập; chưa onboarding → `/onboarding`.

**Đăng nhập:** `/auth/google/login?tz=<múi giờ trình duyệt>` → Google → `/auth/google/callback` (xác minh `id_token`, từ
chối email chưa xác minh) → tạo/cập nhật `users` (múi giờ lấy lần đầu) → tạo phiên, đặt `dd_session` + `dd_csrf` → về web.

**Tải ảnh:** trình duyệt kiểm tra, giải mã HEIC, nén ảnh chính + ảnh nhỏ (bỏ EXIF) → `upload-url` (kiểm số ảnh, hạn
mức, rate limit; URL 5 phút) → PUT thẳng lên R2 (có tiến độ) → xác nhận: backend dựng lại khóa từ `photo_id`, kiểm tồn
tại, magic bytes WebP/JPEG, dung lượng, thêm vào `photos` bằng khóa lạc quan; sai → xóa file, báo lỗi.

**Xác định ngày:** frontend tính `entry_date` theo múi giờ hồ sơ; backend từ chối ngày lớn hơn "hôm nay" theo múi giờ
đó; nhãn "ghi đúng ngày" so `updated_at` (đổi sang múi giờ người dùng) với `entry_date`.

### 5.7. Môi trường và triển khai

| Môi trường | Mô tả                                                                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local      | `docker compose up -d`; API `:8000`, web `:5173`, Mailpit `:8025`, MinIO `:9001`; đăng nhập thử bằng `DEV_LOGIN=true`                                                              |
| CI         | GitHub Actions `ci.yml`: ruff, pytest (MongoDB thật), kiểm tra lệch OpenAPI, oxlint, `tsc`, Vitest, build, e2e (MinIO + Mailpit)                                                   |
| Production | Web: Cloudflare Pages, tải lên bản build `apps/web/dist` (`VITE_API_URL`). API: Render (`render.yaml`), image `apps/api/Dockerfile` (gốc repo, user thường, chỉ uvicorn). Tác vụ: `jobs.yml` |

- **Triển khai:** merge vào `main` qua PR (CI phải xanh) → Render deploy API theo `render.yaml`;
  build web rồi tải `dist` lên Pages bằng tay.
- **Đang chạy trên production (kiểm tra từ bên ngoài 22/12/2026):** API đã có bạn bè, sổ chung, thư và link tắt nhắc viết; web
  là bản cũ hơn, có `/social` và `/profile/letters` nhưng chưa có `/r/:token`, hướng dẫn cho người mới, biểu tượng app.
- **Migration:** chạy **tay** bằng user `jotly_migrate` *trước* khi merge code cần nó; container không chạy migration.
- **Cấu hình:** danh sách biến và giải thích — `apps/api/.env.example`, `apps/web/.env.example`; khóa production ở
  `apps/api/.env.prod` (máy chạy API) và GitHub Secrets. Các bước dựng từ đầu, việc định kỳ, sự cố: [`Deploy.md`](Deploy.md).

---

## 6. Vận hành

`uv run python -m app.jobs.run <tác vụ>` (trong `apps/api`); production chạy qua GitHub Actions `jobs.yml` (cron mỗi giờ,
phút 17, thực tế GitHub chạy thưa và lệch giờ; chạy tay được; action ghim theo commit SHA, khóa chỉ cấp cho bước chạy).
Mỗi lần chạy làm cả 5 tác vụ; hai tác vụ sao lưu chạy với `--if-due`: tính hạn theo lần sao lưu gần nhất trong kho
(không theo giờ chạy), chưa đến hạn thì bỏ qua, cho phép sớm 30 phút. Mã thoát: `0` ổn, chưa cấu hình hoặc chưa đến
hạn · `1` lỗi · `2` sai cú pháp.

| Tác vụ                                       | Lịch                     | Việc                                                                                                      |
| -------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------- |
| `purge_accounts`                             | mỗi lần chạy             | Hoàn tất xóa tài khoản (kho, hồ sơ), gửi email xác nhận                                                   |
| `purge_trash`                                | mỗi lần chạy             | Xóa hẳn trang quá 30 ngày trong thùng rác (ảnh → link → trang) và mục chung đã xóa quá hạn (ảnh → mục); kho lỗi thì giữ lại; ghi `deletion_log` |
| `send_reminders`                             | mỗi lần chạy             | Email nhắc viết cho người đã tới giờ nhắc (giờ địa phương) mà hôm nay chưa ghi; mỗi người tối đa một thư/ngày, vắng lâu thì thưa dần rồi dừng; báo thư gửi tương lai tới ngày mở; thiếu SMTP thì bỏ qua (ADR 0008) |
| `backup_db --if-due`                         | 8 giờ một lần            | Mọi collection → `.tar.gz` ở `db/YYYY/MM/DD/…`; giữ `BACKUP_KEEP` = 21; hạn tính từ tên bản mới nhất      |
| `backup_photos --if-due`                     | 24 giờ một lần           | Chép tăng dần ảnh (cả ảnh đại diện) sang `photos/`; ảnh mất ở kho chính > 7 ngày thì xóa bản sao; lượt không lỗi ghi mốc `state/backup_photos.json` |
| `restore_db --target <db> [--key] [--force]` | khi cần                  | Chạy migration rồi nạp vào DB khác; từ chối DB đang chạy hoặc có dữ liệu nếu không `--force`              |

Chu kỳ đặt bằng `BACKUP_DB_INTERVAL_HOURS` (8), `BACKUP_PHOTOS_INTERVAL_HOURS` (24). Cấu hình (`Settings`) tự cắt khoảng
trắng đầu/cuối mọi giá trị chuỗi (secret dán dính dấu cách từng làm sao lưu lỗi `InvalidRegionError`).

Kho sao lưu: Backblaze B2, bucket riêng tư, lifecycle "chỉ giữ phiên bản mới nhất". Repo công khai: GitHub tắt lịch sau
60 ngày không commit.

---

## 7. Việc còn mở

Toàn bộ việc chưa làm (vận hành, hạ tầng, bảo mật, pháp lý, sản phẩm) nằm ở [`Backlog.md`](Backlog.md).
