import { PenLine } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Logo } from '@/components/layout/Logo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { LANDING_PATH } from '@/lib/session'

const focusRing = 'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus'

/**
 * Khung trang công khai (B8/B10-Public, B8-Off; người nhận link chưa chắc có tài khoản): logo, nút sáng/tối, lời mời
 * viết nhật ký. Không có điều hướng của app. Báo trình duyệt không gửi Referer (đường dẫn có token) và không cho máy
 * tìm kiếm lập chỉ mục.
 */
export function PublicFrame({ title, cta = true, children }: { title: string; cta?: boolean; children: ReactNode }) {
  const t = useT()
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <title>{title}</title>
      <meta name="robots" content="noindex, nofollow" />
      <meta name="referrer" content="no-referrer" />
      <header className="border-b-[1.5px] border-stroke bg-paper">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-4 gap-y-2.5 px-[clamp(16px,4vw,40px)] py-3 max-sm:h-[60px] max-sm:flex-nowrap max-sm:gap-2 max-sm:py-0 max-sm:pr-3 max-sm:pl-4">
          <Link to={LANDING_PATH} aria-label={t('share:public.frameHome')} className={cn('inline-flex min-h-11 items-center rounded-sm', focusRing)}>
            <Logo size="sm" />
          </Link>
          <div className="flex-1" />
          {/* Điện thoại (B10-Public): thanh trên chỉ giữ logo và lời mời viết. */}
          <ThemeToggle className="size-10 rounded-[12px] max-sm:hidden" />
          {cta ? (
            <Link
              to="/"
              className={cn(
                'lift-sm inline-flex h-10 items-center gap-2 rounded-[12px] border-[1.5px] border-stroke bg-card pr-4 pl-3 text-sm font-semibold shadow-sm',
                'max-sm:h-[38px] max-sm:gap-1.5 max-sm:bg-transparent max-sm:px-3 max-sm:text-[13px] max-sm:leading-[18px] max-sm:shadow-none',
                focusRing,
              )}
            >
              <PenLine className="size-[18px] max-sm:size-4" aria-hidden="true" />
              <span className="max-sm:hidden">{t('share:public.ctaDesktop')}</span>
              <span className="sm:hidden">{t('share:public.ctaMobile')}</span>
            </Link>
          ) : null}
        </div>
      </header>
      {children}
      <footer className="border-t-[1.5px] border-stroke max-sm:border-t-0">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-[clamp(16px,4vw,40px)] py-6 max-sm:flex-col max-sm:justify-center max-sm:gap-1.5 max-sm:pt-2 max-sm:pb-7 max-sm:text-center">
          <div className="flex items-center gap-2">
            <span className="max-sm:hidden">
              <Logo size="sm" />
            </span>
            <span className="ml-1.5 text-[13px] leading-[18px] text-ink-soft max-sm:ml-0">
              <span className="sm:hidden">Jotly · </span>
              {t('share:public.tagline')}
            </span>
          </div>
          <div className="flex flex-wrap gap-5 text-[13px] leading-[18px] max-sm:gap-4">
            {/* Link Điều khoản sử dụng thêm lại khi có nội dung thật (MVP Bước 14). */}
            <Link to="/privacy" className={cn('link-underline', focusRing)}>
              {t('share:public.privacy')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
