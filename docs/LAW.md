# Pháp lý: Google Play và luật dữ liệu Việt Nam

Cập nhật 24/12/2026. Tài liệu này tổng hợp để định hướng công việc, **không phải tư vấn pháp lý**. Trước khi phát hành
rộng rãi hoặc nộp hồ sơ, cần luật sư đọc lại phần B và danh sách câu hỏi ở mục 3.

Độ tin cậy của từng ý:

- **[G]** đã đọc trong bản gốc (Công báo, trang hỗ trợ của Google, bản trên cổng pháp luật quốc gia).
- **[S]** đã đọc trong bản sao toàn văn của bên thứ ba; cần đối chiếu Công báo trước khi dẫn chiếu chính thức.
- **[Đ]** suy luận của người viết khi áp vào Jotly, chưa có cơ quan hay luật sư nào xác nhận.

## 1. Tóm tắt

| # | Điều cần biết | Vì sao |
| --- | --- | --- |
| 1 | Phần bạn bè và sổ chung có thể bị xem là **mạng xã hội** | Định nghĩa rộng, và chỉ tổ chức, doanh nghiệp được cung cấp (mục B.3). Đây là câu hỏi lớn nhất, nên hỏi trước tiên |
| 2 | Nội dung nhật ký nhiều khả năng là **dữ liệu cá nhân nhạy cảm** | Kéo theo yêu cầu báo rõ khi xin đồng ý và có thể mất ưu đãi cho đơn vị nhỏ (B.1) |
| 3 | Lưu dữ liệu ở nước ngoài là **chuyển dữ liệu xuyên biên giới** | Có hồ sơ phải nộp trong 60 ngày; ưu đãi cho đơn vị nhỏ không miễn hồ sơ này (B.1) |
| 4 | Google Play cần **trang xóa tài khoản mở được trên web**, điều khoản sử dụng, nút báo cáo và chặn | Bắt buộc với app có tài khoản và có nội dung người dùng chia sẻ (A.2, A.3) |
| 5 | Tài khoản Play cá nhân mới phải thử nghiệm kín với **12 người trong 14 ngày liền** | Nên gom người thử sớm (A.1) |

## 2. Việc cần làm

Đối chiếu với code ngày 24/12/2026. Thứ tự từ trên xuống là thứ tự nên làm.

| Việc | Hiện trạng trong app | Cần cho |
| --- | --- | --- |
| Hỏi luật sư các câu ở mục 3 | Chưa | B.1, B.2, B.3 |
| Sửa chính sách quyền riêng tư cho khớp nơi chạy API | Trang ghi API do Jotly tự vận hành; API hiện chạy trên Render | A.2, B.1 |
| Điều khoản sử dụng, người dùng chấp nhận trước khi đăng nội dung chung | Chưa có trang điều khoản | A.3 |
| Báo cáo nội dung, báo cáo người dùng, chặn người dùng | Mới có hủy kết bạn; kết bạn chỉ qua mã | A.3, B.3 |
| Trang công khai hướng dẫn và yêu cầu xóa tài khoản (vd. `/xoa-tai-khoan`) | Xóa được trong Hồ sơ sau khi đăng nhập; chưa có trang công khai | A.2 |
| Bước đồng ý rõ ràng: hành động chủ động, nói rõ dữ liệu nhạy cảm và nơi lưu, ghi lại ai đồng ý, lúc nào, bản nào | Màn đăng nhập ghi "Khi tiếp tục, bạn đồng ý với…"; máy chủ chưa lưu bằng chứng đồng ý | B.1 |
| Hồ sơ đánh giá tác động chuyển dữ liệu ra nước ngoài | Chưa lập | B.1 |
| Quy trình khi lộ dữ liệu: ai làm gì trong 72 giờ, mẫu báo cáo | Chưa có văn bản | B.1 |
| Xem lại câu "không ghi địa chỉ IP" sau khi có câu trả lời về nghĩa vụ lưu nhật ký hệ thống | App cố ý không lưu IP | B.2, B.3 |
| Khai Data safety, phân loại nội dung, đối tượng 18+ hoặc 16+, khai báo sức khỏe, tài khoản cho người duyệt | Làm khi tạo app trong Play Console | A.4 |

Đã có sẵn: chính sách quyền riêng tư công khai, xóa từng trang, xóa toàn bộ và xóa tài khoản kèm ảnh, bản sao lưu giữ tối đa
7 ngày, HTTPS, kho ảnh riêng tư, bỏ EXIF/GPS trước khi tải lên, không quảng cáo, không theo dõi, không cần giấy tờ tùy thân.

## 3. Câu hỏi cho luật sư hoặc cơ quan quản lý

1. App nhật ký có kết bạn bằng mã và sổ chung hai người có phải "mạng xã hội" theo Nghị định 147/2024 không? Nếu có, cá nhân
   có được vận hành không, hay phải lập doanh nghiệp hoặc tắt phần này ở Việt Nam?
2. Nhật ký và điểm tâm trạng có phải dữ liệu nhạy cảm (đời sống riêng tư, tình trạng sức khỏe) không?
3. Một cá nhân chưa đăng ký kinh doanh có được hưởng miễn trừ của Điều 38 Luật 91/2025 không, và phải nộp hồ sơ nào?
4. Các nghĩa vụ viết cho "doanh nghiệp" trong Luật An ninh mạng (lưu dữ liệu tại Việt Nam, xác thực số điện thoại, lưu nhật ký 12
   tháng) có áp dụng cho cá nhân vận hành ứng dụng không?
5. Dữ liệu đang ở Singapore và Canada cần điều chỉnh gì, theo hồ sơ nào, và tính 60 ngày từ mốc nào?

## A. Google Play

### A.1 Tài khoản nhà phát triển và thử nghiệm

- Phí đăng ký một lần 25 USD, từ 18 tuổi, cần hồ sơ thanh toán của Google. [G] [Đăng ký](https://support.google.com/googleplay/android-developer/answer/6112435)
- Ở Việt Nam cần giấy tờ tùy thân có ảnh và giấy tờ chứng minh địa chỉ cấp trong 90 ngày; tên và địa chỉ phải khớp hồ sơ thanh toán.
  [G] [Giấy tờ theo quốc gia](https://support.google.com/googleplay/android-developer/answer/15633622)
- Tài khoản cá nhân không kiếm tiền: Play hiện công khai **tên pháp lý, quốc gia, email nhà phát triển**. Địa chỉ đầy đủ chỉ hiện
  khi có kiếm tiền. [G] [Thông tin hiển thị](https://support.google.com/googleplay/android-developer/answer/13628312)
- Tài khoản cá nhân tạo sau 13/11/2023: thử nghiệm kín với ít nhất 12 người, tham gia liên tục 14 ngày, rồi mới xin phát hành chính
  thức. [G] [Yêu cầu thử nghiệm](https://support.google.com/googleplay/android-developer/answer/14151465)
- App mới phải nhắm Android 16 (API 36) trở lên. [G] [API đích](https://support.google.com/googleplay/android-developer/answer/11926878)

### A.2 Dữ liệu người dùng và xóa tài khoản

- Chính sách quyền riêng tư phải công khai, mở được cả trong app lẫn trên trang cửa hàng, không phải PDF, nêu: nhà phát triển và cách
  liên hệ, loại dữ liệu, dùng để làm gì, chia sẻ cho ai, cách bảo vệ, thời gian giữ và cách xóa.
  [G] [Dữ liệu người dùng](https://support.google.com/googleplay/android-developer/answer/10144311)
- App tạo được tài khoản (kể cả đăng nhập Google) thì phải có đường xóa trong app **và** một link web dùng được khi không cài app. Khóa
  hay tạm ngưng không tính là xóa. Dữ liệu còn giữ lại phải nói rõ trong chính sách.
  [G] [Xóa tài khoản](https://support.google.com/googleplay/android-developer/answer/13327111)

### A.3 Nội dung do người dùng tạo

Sổ chung cho một nhóm người dùng khác xem nên thuộc chính sách này. Cần: chấp nhận điều khoản trước khi đăng, điều khoản cấm nội dung
xấu, nút báo cáo nội dung và người dùng, nút chặn người dùng, và có xử lý thật. [G] [Nội dung người dùng](https://support.google.com/googleplay/android-developer/answer/9876937)
Google không có trường hợp riêng cho app chỉ chia sẻ giữa bạn bè, nên làm đủ cả báo cáo lẫn chặn. [Đ]

### A.4 Khai báo khi gửi app

| Mục | Dự kiến với Jotly |
| --- | --- |
| [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) [G] | Khai có thu thập: tên, email, mã người dùng, ảnh, nội dung người dùng tạo. Mục đích: chức năng app, quản lý tài khoản. Có mã hóa khi truyền, có cách xóa. Trang mở trong app cũng tính [Đ] |
| [Đối tượng](https://support.google.com/googleplay/android-developer/answer/9893335) [G] | Chọn nhóm không có trẻ em, khớp mức 16+ trong chính sách; có trẻ em thì phải theo chính sách Gia đình |
| [Phân loại nội dung](https://support.google.com/googleplay/android-developer/answer/9859655) [G] | Trả lời bảng câu hỏi IARC, khai có tương tác giữa người dùng |
| [Khai báo sức khỏe](https://support.google.com/googleplay/android-developer/answer/14738291) [G] | Mọi app đều phải khai. Google không nói rõ về nhật ký tâm trạng. Chọn "không có tính năng sức khỏe" và không quảng bá là công cụ trị liệu [Đ] |
| [Đăng nhập cho người duyệt](https://support.google.com/googleplay/android-developer/answer/15748846) [G] | Tài khoản Google mẫu dùng được mọi nơi, hướng dẫn tiếng Anh; nên có hai tài khoản để thử sổ chung [Đ] |
| [App bọc trang web](https://support.google.com/googleplay/android-developer/answer/9899034) [G] | Cấm bọc trang của người khác khi chưa được phép; bọc trang của chính mình thì được, nhưng app phải có chức năng thật và chạy ổn |

## B. Pháp luật Việt Nam

### B.1 Dữ liệu cá nhân

Luật Bảo vệ dữ liệu cá nhân **91/2025/QH15** và Nghị định **356/2025/NĐ-CP**, cùng hiệu lực 01/01/2026; nghị định này thay Nghị định
13/2023. Nguồn: [Luật, bản LuatVietnam](https://luatvietnam.vn/dan-su/luat-bao-ve-du-lieu-ca-nhan-2025-so-91-2025-qh15-405135-d1.html) [S],
[Nghị định, cổng pháp luật quốc gia](https://phapluat.gov.vn/legal-documents/187276) [G].

- **Ai phải theo:** cả cá nhân Việt Nam có xử lý dữ liệu cá nhân, không riêng doanh nghiệp (Luật, Điều 1). [S]
- **Dữ liệu nhạy cảm** gồm đời sống riêng tư, bí mật cá nhân, tình trạng sức khỏe, vị trí lấy từ dịch vụ định vị (NĐ 356, Điều 4). [G]
  Nhật ký gần như chắc chắn chạm nhóm đời sống riêng tư. [Đ]
- **Đồng ý** phải tự nguyện, rõ ràng, theo từng mục đích; im lặng không phải đồng ý (Luật, Điều 9) [S]. Không đánh dấu sẵn, phải báo khi
  dữ liệu là nhạy cảm, phải lưu và chứng minh được ai đồng ý lúc nào (NĐ 356, Điều 6) [G].
- **Trả lời yêu cầu** của người dùng (NĐ 356, Điều 5) [G]:

  | Yêu cầu | Phản hồi | Hoàn thành | Gia hạn một lần |
  | --- | --- | --- | --- |
  | Xem, sửa, xin bản sao | 2 ngày làm việc | 10 ngày | tối đa 10 ngày |
  | Rút đồng ý, hạn chế, phản đối | 2 ngày làm việc | 15 ngày | tối đa 15 ngày |
  | Xóa | 2 ngày làm việc | 20 ngày | tối đa 20 ngày |

- **Chuyển dữ liệu ra nước ngoài:** lưu dữ liệu thu ở Việt Nam trên máy chủ hoặc đám mây ngoài nước cũng tính. Lập hồ sơ đánh giá tác
  động và gửi cơ quan chuyên trách của Bộ Công an trong 60 ngày từ lần chuyển đầu (Luật, Điều 20 [S]; NĐ 356, Điều 17–18 [G]).
  Miễn trừ về đám mây chỉ dành cho dữ liệu nhân viên của chính tổ chức. Người dùng tự chuyển dữ liệu của mình cũng được miễn, nhưng
  không nên dựa vào ý này khi chưa hỏi luật sư. [Đ]
- **Đánh giá tác động xử lý dữ liệu:** cũng 60 ngày từ khi bắt đầu xử lý (Luật, Điều 21 [S]; NĐ 356, Điều 19 [G]).
- **Ưu đãi cho đơn vị nhỏ:** doanh nghiệp nhỏ và khởi nghiệp được chọn chưa làm Điều 21, 22 và khoản 2 Điều 33 trong 5 năm; hộ kinh doanh
  và doanh nghiệp siêu nhỏ được miễn. **Không áp dụng** nếu trực tiếp xử lý dữ liệu nhạy cảm, làm dịch vụ xử lý dữ liệu, hoặc đạt
  100.000 người (Luật, Điều 38 [S]; NĐ 356, Điều 41 [G]). Ưu đãi không nhắc tới Điều 20.
- **Sự cố lộ dữ liệu:** báo cơ quan chuyên trách trong 72 giờ khi có thể gây hại cho an ninh, tính mạng, danh dự, tài sản của người khác
  (Luật, Điều 23) [S]; nội dung báo cáo theo NĐ 356, Điều 28 [G].
- **Mạng xã hội, truyền thông trực tuyến** (Luật, Điều 29) [S]: không bắt chụp giấy tờ tùy thân để xác thực; cho từ chối cookie; có lựa chọn
  không theo dõi; công khai chính sách; cho xem, sửa, xóa dữ liệu.
- **Đám mây:** dữ liệu cá nhân phải mã hóa khi lưu và khi truyền, kiểm soát truy cập chặt (NĐ 356, Điều 12). [G] Cần xác nhận cấu hình mã hóa khi
  lưu của từng nhà cung cấp.
- **Trẻ em:** người đại diện theo pháp luật thực hiện quyền thay trẻ; công bố đời sống riêng tư của trẻ từ 7 tuổi cần cả trẻ và người đại
  diện đồng ý (Luật, Điều 24). [S]
- **Mức phạt tối đa** với tổ chức: 3 tỷ đồng cho vi phạm thông thường, 5% doanh thu năm trước cho vi phạm chuyển dữ liệu xuyên biên giới, 10 lần
  khoản thu cho mua bán dữ liệu; cá nhân bằng một nửa (Luật, Điều 8). [S]

### B.2 An ninh mạng

Luật An ninh mạng **116/2025/QH15**, hiệu lực 01/07/2026 ([bản sao toàn văn](https://ketoananpha.vn/luat-an-ninh-mang-2025)) [S]. Nghị định
**333/2026/NĐ-CP**, hiệu lực 19/08/2026 ([Công báo số 499](https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470335-1787890927_v1_1788486330_signed.pdf)) [G].
Nghị định xử phạt **330/2026/NĐ-CP** ([bản LuatVietnam](https://luatvietnam.vn/vi-pham-hanh-chinh/nghi-dinh-330-2026-nd-cp-xu-phat-vi-pham-hanh-chinh-trong-an-ninh-mang-va-bao-ve-du-lieu-445214-d1.html)) [S], mới đọc một phần.

- Các nghĩa vụ dưới đây viết cho **doanh nghiệp** cung cấp dịch vụ trên Internet tại Việt Nam (Luật, Điều 25; NĐ 333, Điều 16, 19). Cá nhân
  vận hành ứng dụng có thuộc diện này không là câu hỏi 4 ở mục 3.
- Xác thực tài khoản bằng số điện thoại Việt Nam; chỉ tài khoản đã xác thực được đăng, chia sẻ, tương tác (NĐ 333, Điều 16.2). [G]
- Cung cấp thông tin người dùng khi có yêu cầu hợp lệ trong 24 giờ, khẩn cấp 3 giờ; gỡ nội dung vi phạm trong 24 giờ, khẩn cấp 6 giờ
  (NĐ 333, Điều 16.3–16.4). [G]
- Doanh nghiệp trong nước lưu tại Việt Nam thông tin cá nhân và một số dữ liệu tài khoản (NĐ 333, Điều 19). Thời gian tối thiểu 24 tháng, tính từ
  khi nhận yêu cầu lưu trữ (Điều 20.1) [G]; nghị định không nói rõ mốc này áp cho doanh nghiệp trong nước ra sao.
- Trẻ em dùng dịch vụ: cha mẹ hoặc người giám hộ đăng ký tài khoản (Luật, Điều 16). [S]

Thời gian lưu nhật ký hệ thống khác nhau theo từng văn bản, không gộp làm một:

| Văn bản | Lưu gì | Bao lâu | Ai |
| --- | --- | --- | --- |
| NĐ 333/2026, Điều 16.6 [G] | Tài khoản, giờ đăng nhập/xuất, IP, cổng nguồn, nhật ký xử lý nội dung | 12 tháng | Doanh nghiệp cung cấp dịch vụ trên Internet |
| NĐ 330/2026, Điều 34 [S] | Thiết bị, IP, giờ đăng nhập của tài khoản số | 90 ngày (không làm thì bị phạt) | Cần đọc kỹ đối tượng |
| NĐ 147/2024, Điều 27 [S] | Tài khoản, giờ đăng nhập/xuất, IP, nhật ký xử lý | 2 năm | Mạng xã hội được cấp phép hoặc thông báo |

### B.3 Mạng xã hội

Nghị định **147/2024/NĐ-CP**, hiệu lực 25/12/2024, sửa một phần bởi **116/2026/NĐ-CP** từ 08/04/2026. Nguồn:
[bản Caselaw của NĐ 147](https://caselaw.vn/van-ban-phap-luat/411608-nghi-dinh-so-147-2024-nd-cp-ngay-09-11-2024-cua-chinh-phu-quan-ly-cung-cap-su-dung-dich-vu-internet-va-thong-tin-tren-mang?luocdo=true) [S],
[NĐ 116](https://caselaw.vn/van-ban-phap-luat/nghi-dinh-116-2026-nd-cp-sua-doi-mot-so-nghi-dinh-co-thu-tuc-hanh-chinh-san-xuat-2uh8p) [S],
[tóm tắt của KPMG](https://assets.kpmg.com/content/dam/kpmg/vn/pdf/Legal-Update/2025/02/decree-147-on-internet-services-vi.pdf).

- **Định nghĩa** (Điều 3.25): hệ thống trên web hoặc ứng dụng cho người dùng cung cấp, trao đổi, tương tác và chia sẻ thông tin với nhau.
  Không có ngoại lệ ghi rõ cho nhóm kín hai người.
- **Ai được làm** (Điều 24): cơ quan, tổ chức, doanh nghiệp. Cá nhân không được nhắc tới.
- **Ngưỡng:** từ 10.000 lượt truy cập mỗi tháng (trung bình 6 tháng) hoặc trên 1.000 người dùng thường xuyên mỗi tháng thì cần giấy phép.
  Dưới ngưỡng vẫn phải có **giấy xác nhận thông báo trước khi chạy**.
- **Điều kiện nếu thuộc diện:** tên miền `.vn` chính, dữ liệu người dùng trên máy chủ có IP Việt Nam, bộ phận nội dung và kỹ thuật, người trực
  24/7, điều khoản dịch vụ, công cụ kiểm duyệt (Điều 26–28).
- **Người dùng:** xác thực bằng số điện thoại Việt Nam; dưới 16 tuổi do cha mẹ hoặc người giám hộ đăng ký (Điều 27.3).
- **Gỡ nội dung vi phạm:** 24 giờ khi cơ quan yêu cầu, 48 giờ khi có khiếu nại hợp lệ của người dùng (Điều 24, 35).

**Áp vào Jotly [Đ]:** nhật ký cá nhân không chia sẻ thì khó gọi là mạng xã hội. Kết bạn, sổ chung và link công khai nằm gần định nghĩa hơn. Khi
chưa có câu trả lời, giữ phần này nhỏ: kết bạn chỉ qua mã, không có bảng tin công khai, không tìm người lạ, không livestream, không thu tiền.
Phương án dự phòng nếu bị coi là mạng xã hội: phát hành bản Play chỉ có nhật ký cá nhân, tắt phần bạn bè.

## C. Chưa kiểm chứng

- Mới đọc Luật 91/2025, Luật 116/2025, NĐ 147, NĐ 116 qua bản sao; chưa đối chiếu từng điều với Công báo.
- Chưa đọc hết NĐ 330/2026; một trang nói NĐ 356 bị sửa bởi NĐ 392/2026 nhưng chưa xác nhận được.
- Chưa rõ NĐ 53/2022 đã bị thay hoàn toàn chưa: NĐ 333 chỉ nhắc tới nó ở điều khoản chuyển tiếp.
- Chưa xem luật thuế, thương mại điện tử, thanh toán; cần khi Jotly bắt đầu thu tiền.
- Chính sách Google và nghị định đổi thường xuyên: đọc lại các link trên ngay trước khi gửi app.
