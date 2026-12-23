import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { applyUpdate, dismissUpdate, useUpdateReady } from '@/lib/appUpdate'
import { useT } from '@/lib/i18n'
import { useServerWaking } from '@/lib/serverWake'

/** Thẻ nổi "Jotly có bản mới" (canvas Jotly trên điện thoại). Cùng chỗ với WakingBanner nên nhường khi thẻ đó đang hiện. */
export function UpdatePrompt() {
  const t = useT()
  const ready = useUpdateReady()
  const waking = useServerWaking()
  if (!ready || waking) return null
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(82px+max(14px,env(safe-area-inset-bottom)))] z-50 flex justify-center md:bottom-6"
    >
      <div className="pointer-events-auto flex w-full max-w-[460px] animate-rise items-center gap-2 rounded-lg edge bg-card py-3 pr-2 pl-4 shadow-md">
        <p className="flex-1 text-sm leading-[22px]">
          <strong className="font-semibold">{t('components:update.title')}</strong> {t('components:update.body')}
        </p>
        <Button variant="cta" className="h-11 shrink-0" onClick={() => applyUpdate()}>
          {t('components:update.reload')}
        </Button>
        <button
          type="button"
          aria-label={t('components:update.later')}
          onClick={dismissUpdate}
          className="press inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
