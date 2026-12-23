import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router'
import { PlainFrame } from '@/components/layout/PlainFrame'
import { t } from '@/lib/i18n'
import { tierLimits } from '@/lib/limits'

/**
 * Chính sách quyền riêng tư (đặc tả 4.1, MVP Bước 14). Mỗi câu phải đúng với code hiện tại: đổi cách thu thập/lưu
 * dữ liệu (thêm Sentry, Umami, nhà cung cấp mới…) thì sửa trang này và ngày cập nhật cùng lúc.
 * Chưa được rà soát pháp lý: làm trước khi ra mắt công khai (đặc tả 4.1, mục Pháp lý).
 */
export const CONTACT_EMAIL = 'bachvuongtri@gmail.com'
const UPDATED = '22/12/2026'
const MIN_AGE = 16

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-heading">
        {title}
      </h2>
      {children}
    </section>
  )
}

function List({ children }: { children: ReactNode }) {
  return <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-ink-soft">{children}</ul>
}

const Mail = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className="link-underline font-medium break-all">
    {CONTACT_EMAIL}
  </a>
)

export function PrivacyPolicy() {
  const { i18n } = useTranslation() // vẽ lại khi đổi ngôn ngữ
  const { restore_days } = tierLimits().entry
  const navigate = useNavigate()
  // App đã cài không có nút quay lại của trình duyệt. 'default' = mở thẳng trang này, không có màn trước.
  const canGoBack = useLocation().key !== 'default'
  return (
    <PlainFrame>
      <title>{t('legal:pageTitle')}</title>
      <article className="mx-auto flex w-full max-w-[720px] flex-col gap-10 py-6 text-body md:py-10 md:text-reading">
        <header className="flex flex-col gap-2">
          {canGoBack ? (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="press back-nudge -ml-2 inline-flex h-11 items-center gap-1.5 self-start rounded-[12px] pr-3 pl-2 text-sm font-medium"
            >
              <ArrowLeft className="size-[18px]" aria-hidden="true" />
              {t('legal:back')}
            </button>
          ) : null}
          {i18n.language === 'en' ? (
            <p role="note" className="rounded-md border-[1.5px] border-line-soft bg-sunk px-3.5 py-2.5 text-label font-medium">
              {t('legal:englishNotice')}
            </p>
          ) : null}
          <p className="text-label font-normal text-ink-soft">{t('legal:updated', { when: UPDATED })}</p>
          <h1 className="text-title">{t('legal:heading')}</h1>
          <p className="text-ink-soft">
            Jotly là nhật ký cá nhân. Trang này nói rõ Jotly lưu gì, để làm gì, ai xem được và bạn xóa như thế nào.
            Jotly đang ở giai đoạn thử nghiệm (beta).
          </p>
        </header>

        <section aria-label="Tóm tắt" className="rounded-lg border-[1.5px] border-stroke bg-card p-5 shadow-sm md:p-6">
          <List>
            <li>Nhật ký cá nhân mặc định chỉ mình bạn xem được. Chỉ khi bạn tự tạo link chia sẻ thì người có link mới xem được.</li>
            <li>Khi bạn kết bạn và mở sổ chung, bạn bè chỉ xem được các mục chung mà bạn tự viết vào sổ — không bao giờ xem được nhật ký cá nhân của bạn.</li>
            <li>Jotly không bán dữ liệu, không chạy quảng cáo, không dùng nhật ký của bạn để huấn luyện AI.</li>
            <li>Jotly hiện không dùng công cụ phân tích hành vi hay theo dõi quảng cáo.</li>
            <li>Bạn xóa được từng trang, toàn bộ dữ liệu hoặc cả tài khoản bất cứ lúc nào.</li>
          </List>
        </section>

        <Section id="pv-thu-thap" title="1. Jotly lưu những gì">
          <List>
            <li>
              <strong>Tài khoản Google</strong> khi bạn đăng nhập: email, tên hiển thị, link ảnh đại diện và mã định danh
              Google. Jotly không nhận và không lưu mật khẩu của bạn.
            </li>
            <li>
              <strong>Cài đặt</strong>: múi giờ (lấy từ trình duyệt lần đầu đăng nhập), bộ biểu tượng, màu cờ tự chọn, ảnh
              đại diện nếu bạn tải lên.
            </li>
            <li>
              <strong>Nhật ký</strong>: điểm, tiêu đề, nội dung, từ khóa, biểu tượng phụ, cờ hiệu và ảnh của từng ngày, cùng
              thời điểm tạo/sửa.
            </li>
            <li>
              <strong>Ảnh</strong> được nén ngay trên máy bạn trước khi tải lên; ảnh gốc không rời khỏi thiết bị. Khi nén,
              thông tin kèm theo ảnh (EXIF, gồm cả vị trí GPS) bị bỏ đi.
            </li>
            <li>
              <strong>Link chia sẻ</strong> bạn tạo và các phần bạn chọn cho hiện.
            </li>
            <li>
              <strong>Sổ chung</strong> khi bạn kết bạn: các mục chung bạn viết (điểm, tiêu đề, nội dung ngắn,
              biểu tượng, cờ hiệu, ảnh), mã bạn để người khác mời kết bạn, và thông tin ai là thành viên của sổ.
            </li>
            <li>
              <strong>Thư gửi tương lai</strong>: nội dung và ngày mở thư; chỉ bạn xem được.
            </li>
            <li>
              <strong>Lần hoạt động</strong>: thời điểm gần nhất bạn dùng Jotly.
            </li>
            <li>
              <strong>Góp ý</strong> bạn gửi qua nút Góp ý.
            </li>
            <li>
              <strong>Phiên đăng nhập</strong>: chỉ lưu mã phiên đã băm và thời hạn. Jotly không lưu địa chỉ IP hay thông tin
              trình duyệt của bạn.
            </li>
          </List>
        </Section>

        <Section id="pv-muc-dich" title="2. Dùng để làm gì">
          <List>
            <li>Đăng nhập và giữ bạn đăng nhập trên thiết bị.</li>
            <li>Hiện nhật ký, lịch, Year in Pixels, thống kê và tìm kiếm cho chính bạn.</li>
            <li>Trả lời góp ý của bạn.</li>
            <li>Gửi một email xác nhận khi tài khoản của bạn đã được xóa. Jotly không gửi email quảng cáo.</li>
            <li>
              Nếu bạn bật <strong>nhắc viết</strong> (Hồ sơ): gửi tối đa một email mỗi ngày vào giờ bạn chọn, chỉ khi hôm đó
              bạn chưa ghi. Lâu không mở Jotly (theo lần hoạt động) thì nhắc thưa dần rồi dừng. Thư không chứa gì từ nhật
              ký. Tắt trong Hồ sơ lúc nào cũng được.
            </li>
            <li>
              Nếu bạn viết <strong>thư gửi tương lai</strong>: gửi một email báo khi thư tới ngày mở. Email không chứa nội
              dung thư.
            </li>
            <li>Giữ dịch vụ an toàn: chống lạm dụng (giới hạn số lần gọi), sao lưu để khôi phục khi có sự cố.</li>
          </List>
        </Section>

        <Section id="pv-nguoi-xem" title="3. Ai xem được nhật ký">
          <p>
            Nhật ký cá nhân của bạn chỉ bạn xem được, trừ khi bạn tự tạo link chia sẻ: khi đó, bất kỳ ai có link đều
            xem được những phần bạn đã chọn (điểm, tiêu đề, nội dung, ảnh…), không cần đăng nhập. Trang chia sẻ không
            hiện email của bạn, chỉ hiện tên nếu bạn chọn, và báo công cụ tìm kiếm không lập chỉ mục. Tắt chia sẻ thì
            link ngừng hoạt động ngay.
          </p>
          <p>
            Nếu bạn kết bạn và cùng mở một cuốn sổ chung, người bạn có thể xem các mục chung mà bạn viết vào sổ ấy —
            và bạn xem các mục của họ. Hai bên không bao giờ xem được nhật ký cá nhân của nhau. Kết thúc sổ chung thì
            mỗi người chỉ còn thấy các mục mình đã viết; các mục cũ không bị xóa, sổ đã kết thúc vẫn hiện tên và ảnh đại
            diện của nhau.
          </p>
          <p>
            Người có mã bạn của bạn gửi được lời mời kết bạn và thấy tên, ảnh đại diện của bạn. Bạn bè thấy thêm lần hoạt
            động gần nhất của bạn; hủy kết bạn thì họ không còn thấy nữa.
          </p>
        </Section>

        <Section id="pv-luu-tru" title="4. Lưu ở đâu và bảo vệ thế nào">
          <List>
            <li>Mọi kết nối dùng HTTPS. Phiên đăng nhập nằm trong cookie mà mã JavaScript trên trang không đọc được.</li>
            <li>Kho ảnh là kho riêng tư; link xem ảnh chỉ dùng được khoảng 1 giờ.</li>
            <li>
              Nhật ký hệ thống (log) chỉ ghi mã người dùng nội bộ, đường dẫn API, mã kết quả và thời gian xử lý; không ghi
              tiêu đề, nội dung, từ khóa, ảnh hay địa chỉ IP. Log được giữ 14–30 ngày.
            </li>
            <li>
              Jotly dùng các nhà cung cấp hạ tầng sau để chạy dịch vụ. Dữ liệu có thể được lưu ở máy chủ ngoài Việt Nam:
              <ul className="mt-2 flex list-[circle] flex-col gap-1.5 pl-5">
                <li>Google: đăng nhập; gửi email (góp ý, xác nhận xóa tài khoản, nhắc viết nếu bạn bật, báo thư gửi tương lai tới ngày mở).</li>
                <li>Máy chủ ứng dụng (API): do Jotly tự vận hành, kết nối ra Internet qua Cloudflare.</li>
                <li>MongoDB Atlas: cơ sở dữ liệu (Singapore).</li>
                <li>Cloudflare: phục vụ trang web, chuyển tiếp kết nối tới máy chủ ứng dụng và lưu ảnh (kho ảnh R2).</li>
                <li>GitHub: chạy các tác vụ định kỳ (dọn dữ liệu đã xóa, sao lưu).</li>
                <li>Backblaze: lưu bản sao lưu (máy chủ ở Canada).</li>
              </ul>
            </li>
          </List>
        </Section>

        <Section id="pv-cookie" title="5. Cookie và dữ liệu trên trình duyệt">
          <List>
            <li>
              <code className="font-mono text-[0.9em]">dd_session</code> và{' '}
              <code className="font-mono text-[0.9em]">dd_csrf</code>: giữ đăng nhập và chống giả mạo yêu cầu; thời hạn 30
              ngày, tự gia hạn khi bạn dùng, bị xóa khi bạn đăng xuất.
            </li>
            <li>
              <code className="font-mono text-[0.9em]">dd_oauth</code>: chỉ dùng trong lúc đăng nhập bằng Google, hết hạn
              sau 10 phút.
            </li>
            <li>
              Trình duyệt lưu lựa chọn giao diện (sáng/tối, cách tô màu Year in Pixels) và bản nháp đang viết dở để không mất
              chữ khi mất mạng. Nháp bị xóa khi đã lưu lên máy chủ và khi bạn đăng xuất. Để mở được khi mất mạng, trình duyệt còn
              giữ phần khung của ứng dụng (không có nội dung nhật ký) cùng mã tài khoản đã băm, múi giờ và bộ biểu tượng của
              bạn; phần của tài khoản bị xóa khi bạn đăng xuất.
            </li>
            <li>Jotly không dùng cookie quảng cáo hay cookie theo dõi của bên thứ ba.</li>
          </List>
        </Section>

        <Section id="pv-xoa" title="6. Thời gian lưu và cách xóa">
          <List>
            <li>
              Trang bạn xóa nằm trong thùng rác {restore_days} ngày để khôi phục được, sau đó bị xóa hẳn cùng ảnh. Mục
              chung bạn xóa ẩn ngay và cũng bị xóa hẳn cùng ảnh sau {restore_days} ngày.
            </li>
            <li>
              <strong>Xóa toàn bộ dữ liệu</strong> (trong Hồ sơ): xóa mọi trang, ảnh nhật ký và link chia sẻ; giữ tài khoản,
              cài đặt và thư gửi tương lai. Bạn bè, sổ chung, mục chung và ảnh trong sổ không bị xóa theo; muốn dừng quan
              hệ, kết thúc từng sổ chung hoặc hủy kết bạn trong mục Bạn bè.
            </li>
            <li>
              <strong>Xóa tài khoản</strong> (trong Hồ sơ): đăng xuất ngay, xóa nhật ký, thư, ảnh, link chia sẻ, phiên đăng
              nhập, hồ sơ, quan hệ bạn bè và mọi mục chung bạn viết. Sổ chung chuyển sang đã kết thúc để người kia vẫn đọc
              được mục của chính họ (sổ chỉ còn mã nội bộ của bạn, không còn tên hay email); khi cả hai đã xóa tài khoản
              thì sổ bị xóa. Góp ý bạn từng gửi được giữ lại nhưng tách khỏi tài khoản; bản email góp ý đã gửi tới hộp thư
              của người vận hành không tự xóa được.
            </li>
            <li>
              Bản sao lưu được giữ tối đa 7 ngày, nên dữ liệu đã xóa có thể còn trong bản sao lưu đến 7 ngày rồi mới mất hẳn.
              Jotly không dùng bản sao lưu để khôi phục dữ liệu bạn đã xóa.
            </li>
            <li>Jotly hiện chưa có tính năng xuất dữ liệu.</li>
          </List>
        </Section>

        <Section id="pv-quyen" title="7. Quyền của bạn">
          <p>
            Theo quy định của pháp luật Việt Nam về bảo vệ dữ liệu cá nhân, bạn có quyền được biết dữ liệu của mình được xử
            lý thế nào, xem và sửa dữ liệu, xóa dữ liệu, rút lại sự đồng ý và khiếu nại. Phần lớn việc này bạn tự làm được
            trong app (sửa hồ sơ, sửa hoặc xóa trang, xóa tài khoản). Với yêu cầu khác, hãy gửi email tới <Mail />.
          </p>
        </Section>

        <Section id="pv-tuoi" title="8. Độ tuổi">
          <p>
            Jotly dành cho người từ {MIN_AGE} tuổi trở lên. Nếu bạn biết một tài khoản thuộc về người dưới {MIN_AGE} tuổi,
            hãy báo qua <Mail /> để tài khoản đó được xóa.
          </p>
        </Section>

        <Section id="pv-thay-doi" title="9. Thay đổi chính sách">
          <p>
            Khi Jotly thay đổi cách thu thập hay dùng dữ liệu (ví dụ thêm công cụ bắt lỗi hoặc thống kê), trang này sẽ được
            cập nhật kèm ngày ở đầu trang. Với thay đổi quan trọng, Jotly sẽ thông báo cho bạn trước khi áp dụng.
          </p>
        </Section>

        <Section id="pv-lien-he" title="10. Liên hệ">
          <p>
            Câu hỏi về quyền riêng tư: <Mail />. Nếu đang đăng nhập, bạn cũng có thể dùng nút Góp ý trong{' '}
            <Link to="/profile" className="link-underline font-medium">
              Hồ sơ
            </Link>
            .
          </p>
        </Section>
      </article>
    </PlainFrame>
  )
}
