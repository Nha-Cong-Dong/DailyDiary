import { useState, type ReactNode } from 'react'
import { BottomSheet } from '@/components/diary/BottomSheet'
import { LogoMark } from '@/components/layout/Logo'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { promptInstall, type InstallWay } from '@/lib/install'
import { cn } from '@/lib/utils'
import { InstallSteps } from './InstallSteps'

/** Biểu tượng app như trên màn hình chính. */
export function AppIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0 items-center justify-center rounded-[14px] edge bg-lavender [--icon-ink:var(--on-accent)]', className)}>
      <LogoMark size={32} />
    </span>
  )
}

/** Nút cài: mở hộp cài của trình duyệt, hoặc bảng chỉ cách thêm bằng tay khi trình duyệt không cho. */
export function InstallButton({ way, label, className, onDone }: { way: Exclude<InstallWay, null>; label: ReactNode; className?: string; onDone?: () => void }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const steps = way === 'prompt' ? null : way
  const close = () => {
    setOpen(false)
    onDone?.()
  }
  return (
    <>
      <Button
        variant="secondary"
        className={cn('h-12 bg-peach text-on-accent active:bg-peach', className)}
        aria-haspopup={steps ? 'dialog' : undefined}
        onClick={() => (steps ? setOpen(true) : void promptInstall())}
      >
        {label}
      </Button>
      {steps ? (
        <BottomSheet
          open={open}
          onOpenChange={setOpen}
          layout="responsive"
          title={
            <span className="flex items-center gap-3.5">
              <AppIcon className="size-14" />
              {t(steps === 'desktop' ? 'install:desktop.title' : 'install:title')}
            </span>
          }
        >
          <InstallSteps way={steps} />
          {steps === 'desktop' ? <p className="text-body text-ink-soft">{t('install:desktop.missing')}</p> : null}
          <Button variant="secondary" className="h-12 bg-peach text-on-accent active:bg-peach" onClick={close}>
            {t('install:gotIt')}
          </Button>
        </BottomSheet>
      ) : null}
    </>
  )
}
