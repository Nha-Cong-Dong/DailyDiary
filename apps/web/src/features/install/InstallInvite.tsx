import { useId } from 'react'
import { useT } from '@/lib/i18n'
import { dismissInvite, isDesktop, useInstallWay, useInviteDismissed } from '@/lib/install'
import { AppIcon, InstallButton } from './InstallButton'

/** Số trang gần đây (gồm hôm nay) trước khi mời: đủ để thấy họ viết đều. */
const MIN_PAGES = 3

/** Thẻ mời đặt Jotly lên màn hình chính, cuối màn Hôm nay sau khi trang đã lưu (canvas Jotly trên điện thoại). */
export function InstallInvite({ pages }: { pages: number }) {
  const t = useT()
  const id = useId()
  const way = useInstallWay()
  const dismissed = useInviteDismissed()
  // 'android' (trình duyệt không cho mở hộp cài): có thể đã cài rồi nên không mời, chỉ để ở Hồ sơ.
  // Máy tính cũng không mời: lối cài nằm ở Hồ sơ và trang /tai.
  if (isDesktop() || dismissed || pages < MIN_PAGES || (way !== 'prompt' && way !== 'ios')) return null
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3.5 rounded-[18px] edge bg-sage-soft p-4 shadow-sm">
      <div className="flex items-center gap-3.5">
        <AppIcon className="size-14" />
        <div>
          <h2 id={id} className="text-lg leading-[25px] font-semibold">
            {t('install:title')}
          </h2>
          <p className="text-[15px] leading-[22px]">{t('install:inviteBody')}</p>
        </div>
      </div>
      <div className="flex items-center gap-2.5">
        <InstallButton way={way} label={t('install:install')} onDone={dismissInvite} />
        <button
          type="button"
          onClick={dismissInvite}
          className="min-h-11 cursor-pointer rounded-md px-2 text-[15px] leading-[22px] font-medium underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {t('install:later')}
        </button>
      </div>
    </section>
  )
}
