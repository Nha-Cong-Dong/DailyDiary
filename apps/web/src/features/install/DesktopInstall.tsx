import { AppWindow } from 'lucide-react'
import { Link } from 'react-router'
import { useT } from '@/lib/i18n'
import { INSTALL_URL, isDesktop, isWindows, useInstallWay } from '@/lib/install'
import { cn } from '@/lib/utils'
import { InstallButton } from './InstallButton'

/** Nút cài trên máy tính, dùng ở trang chủ và /tai. Điện thoại hoặc app đã cài: không vẽ gì. */
export function DesktopInstall({ primary, className }: { primary?: boolean; className?: string }) {
  const t = useT()
  const way = useInstallWay()
  if (!way || !isDesktop()) return null
  return (
    <div className={className}>
      <InstallButton
        way={way}
        label={
          <>
            <AppWindow className="size-5" aria-hidden="true" />
            {t(isWindows() ? 'install:get.windows' : 'install:get.computer')}
          </>
        }
        className={cn('h-[52px] gap-2.5 rounded-[16px] px-5', !primary && 'bg-card text-ink active:bg-card')}
      />
    </div>
  )
}

/** Mã QR và link của trang /tai. Nền trắng ở cả hai chế độ sáng tối để máy ảnh đọc được. */
export function PhoneQr({ className }: { className?: string }) {
  const t = useT()
  return (
    <figure className={cn('flex w-full max-w-[300px] flex-col items-center gap-4 rounded-lg edge bg-card p-6 text-center shadow-md', className)}>
      <img src="/qr-tai.svg" alt={t('install:page.qrAlt')} width={232} height={232} loading="lazy" className="rounded-md bg-white" />
      <figcaption className="flex flex-col items-center gap-1">
        <span className="text-body font-semibold">{t('install:page.qr')}</span>
        <Link to="/tai" className="link-underline text-body font-medium">
          {INSTALL_URL.replace('https://', '')}
        </Link>
      </figcaption>
    </figure>
  )
}
