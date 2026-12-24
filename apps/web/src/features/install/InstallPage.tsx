import { Copy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Toast } from '@/components/diary/Toast'
import { LanguageSwitch } from '@/components/layout/LanguageSwitch'
import { PlainFrame } from '@/components/layout/PlainFrame'
import { Button } from '@/components/ui/button'
import { useCopyLink } from '@/features/share/useCopyLink'
import { useT } from '@/lib/i18n'
import { INSTALL_URL, isDesktop, isWindows, openedInApp, useInstallWay, useStandalone } from '@/lib/install'
import { cn } from '@/lib/utils'
import { AppIcon, InstallButton } from './InstallButton'
import { InstallSteps } from './InstallSteps'

const FAQ = ['cost', 'store', 'remove'] as const

/** Trang công khai /tai (ADR 0009): gửi một link hoặc mã QR là người khác tự cài được Jotly. */
export function InstallPage() {
  const t = useT()
  const [desktop] = useState(isDesktop)
  return (
    <PlainFrame>
      <title>{t('install:page.metaTitle')}</title>
      <div className="mx-auto flex w-full max-w-[920px] flex-col gap-12 py-2 md:gap-16 md:py-8">
        <div className={cn('grid gap-8', desktop && 'md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-14')}>
          <div className="flex flex-col items-start gap-5">
            <AppIcon className="size-16" />
            <div className="flex flex-col gap-2">
              <h1 className="text-title">{t('install:page.title')}</h1>
              <p className="max-w-[52ch] text-reading text-ink-soft">{t('install:page.lead')}</p>
            </div>
            <InstallHere desktop={desktop} />
          </div>
          {desktop ? (
            <figure className="flex w-full max-w-[300px] flex-col items-center gap-4 justify-self-center rounded-lg edge bg-card p-6 text-center shadow-md">
              {/* Nền trắng ở cả hai chế độ sáng tối để máy ảnh đọc được. */}
              <img src="/qr-tai.svg" alt={t('install:page.qrAlt')} width={232} height={232} className="rounded-md bg-white" />
              <figcaption className="flex flex-col gap-0.5">
                <span className="text-body font-semibold">{t('install:page.qr')}</span>
                <span className="text-label font-normal text-ink-soft">{INSTALL_URL.replace('https://', '')}</span>
              </figcaption>
            </figure>
          ) : null}
        </div>
        <dl className="flex max-w-[65ch] flex-col gap-6">
          {FAQ.map((key) => (
            <div key={key} className="flex flex-col gap-1">
              <dt className="text-body font-semibold">{t(`install:page.faq.${key}.q`)}</dt>
              <dd className="text-body text-ink-soft">{t(`install:page.faq.${key}.a`)}</dd>
            </div>
          ))}
        </dl>
        <LanguageSwitch className="self-start" />
      </div>
    </PlainFrame>
  )
}

/** Phần cài cho đúng máy và trình duyệt đang mở trang. */
function InstallHere({ desktop }: { desktop: boolean }) {
  const t = useT()
  const way = useInstallWay()
  const standalone = useStandalone()
  const [inApp] = useState(openedInApp)
  const { copied, toast, copy } = useCopyLink()

  if (standalone)
    return (
      <>
        <p className="text-body">{t('install:page.here')}</p>
        <Button asChild className="h-[52px] px-7">
          <Link to="/today">{t('install:page.open')}</Link>
        </Button>
      </>
    )
  // Vừa cài xong ngay trong tab này: tab không phải là app, chỉ chỗ để tìm.
  if (!way) return <p className="max-w-[52ch] text-body font-semibold">{t(isWindows() ? 'install:page.doneWindows' : 'install:page.done')}</p>
  if (inApp)
    return (
      <>
        <p className="max-w-[52ch] text-body font-semibold">{t('install:inApp.why')}</p>
        <InstallSteps way="inApp" />
        <Button variant="secondary" className="h-12 bg-peach text-on-accent active:bg-peach" onClick={() => void copy(INSTALL_URL, 'install')}>
          <Copy aria-hidden="true" />
          {t(copied ? 'install:page.copied' : 'install:page.copy')}
        </Button>
        {/* Vài trình duyệt trong app chặn chép: vẫn còn địa chỉ để giữ và chép tay. */}
        <p className="text-body break-all select-all">{INSTALL_URL}</p>
        <Toast open={!!toast}>{toast}</Toast>
      </>
    )
  return (
    <>
      {way === 'ios' ? (
        <InstallSteps way="ios" />
      ) : (
        <InstallButton way={way} label={t(desktop ? 'install:page.installDesktop' : 'install:install')} className="h-[52px] px-7" />
      )}
      {desktop && isWindows() ? <p className="max-w-[52ch] text-body text-ink-soft">{t('install:page.windows')}</p> : null}
      <Link to="/today" className="link-underline text-body font-medium">
        {t('install:page.browser')}
      </Link>
    </>
  )
}
