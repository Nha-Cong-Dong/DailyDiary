import { AppWindow, Store } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { INSTALL_URL, isDesktop, isWindows, MICROSOFT_STORE_URL, useInstallWay } from '@/lib/install'
import { cn } from '@/lib/utils'
import { InstallButton } from './InstallButton'

const box = 'h-[60px] justify-start gap-3 rounded-[16px] px-4 text-left'

function TwoLines({ over, name }: { over: string; name: string }) {
  return (
    <span className="flex flex-col">
      <span className="text-label leading-[18px] font-normal">{over}</span>{' '}
      <span className="text-body leading-[22px] font-semibold whitespace-nowrap">{name}</span>
    </span>
  )
}

/**
 * Hai lối tải trên máy tính: cài thẳng từ trình duyệt, và Microsoft Store. Microsoft chỉ cho dùng huy hiệu của họ khi app
 * đã có trên Store, nên nút này là kiểu của Jotly, ghi "Sắp có" tới khi có link. Điện thoại hoặc app đã cài: không vẽ gì.
 */
export function DesktopDownloads({ primary, className }: { primary?: boolean; className?: string }) {
  const t = useT()
  const way = useInstallWay()
  if (!way || !isDesktop()) return null
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      <InstallButton
        way={way}
        label={
          <>
            <AppWindow className="size-6" aria-hidden="true" />
            <TwoLines over={t('install:get.over')} name={isWindows() ? 'Windows' : t('install:get.computer')} />
          </>
        }
        className={cn(box, !primary && 'bg-card text-ink active:bg-card')}
      />
      {!isWindows() ? null : MICROSOFT_STORE_URL ? (
        <a
          href={MICROSOFT_STORE_URL}
          className={cn(box, 'lift-sm inline-flex items-center border-[1.5px] border-stroke bg-card shadow-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus')}
        >
          <Store className="size-6" aria-hidden="true" />
          <TwoLines over={t('install:get.storeOver')} name="Microsoft Store" />
        </a>
      ) : (
        <span className={cn(box, 'inline-flex items-center border-[1.5px] border-dashed border-line-soft bg-sunk text-ink-soft')}>
          <Store className="size-6" aria-hidden="true" />
          <TwoLines over={t('install:get.storeSoon')} name="Microsoft Store" />
        </span>
      )}
    </div>
  )
}

/** Mã QR mở trang /tai trên điện thoại. Nền trắng ở cả hai chế độ sáng tối để máy ảnh đọc được. */
export function PhoneQr({ className }: { className?: string }) {
  const t = useT()
  return (
    <figure className={cn('flex w-full max-w-[300px] flex-col items-center gap-4 rounded-lg edge bg-card p-6 text-center shadow-md', className)}>
      <img src="/qr-tai.svg" alt={t('install:page.qrAlt')} width={232} height={232} loading="lazy" className="rounded-md bg-white" />
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-body font-semibold">{t('install:page.qr')}</span>
        <span className="text-label font-normal text-ink-soft">{INSTALL_URL.replace('https://', '')}</span>
      </figcaption>
    </figure>
  )
}
