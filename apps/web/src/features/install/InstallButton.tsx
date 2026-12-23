import { EllipsisVertical, Plus, Share, SquarePlus, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { BottomSheet } from '@/components/diary/BottomSheet'
import { LogoMark } from '@/components/layout/Logo'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { promptInstall, type InstallWay } from '@/lib/install'
import { rich } from '@/lib/rich'
import { cn } from '@/lib/utils'

/** Biểu tượng app như trên màn hình chính. */
export function AppIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0 items-center justify-center rounded-[14px] edge bg-lavender [--icon-ink:var(--on-accent)]', className)}>
      <LogoMark size={32} />
    </span>
  )
}

const STEPS = {
  ios: [
    [Share, 'install:ios.share'],
    [SquarePlus, 'install:ios.add'],
    [Plus, 'install:ios.confirm'],
  ],
  android: [
    [EllipsisVertical, 'install:android.menu'],
    [SquarePlus, 'install:android.add'],
    [Plus, 'install:android.confirm'],
  ],
} as const satisfies Record<string, readonly (readonly [LucideIcon, string])[]>

/** Nút cài: mở hộp cài của trình duyệt, hoặc bảng chỉ cách thêm bằng tay khi trình duyệt không cho. */
export function InstallButton({ way, label, className, onDone }: { way: Exclude<InstallWay, null>; label: string; className?: string; onDone?: () => void }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const steps = way === 'prompt' ? null : STEPS[way]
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
          title={
            <span className="flex items-center gap-3.5">
              <AppIcon className="size-14" />
              {t('install:title')}
            </span>
          }
        >
          <ol className="flex flex-col gap-3">
            {steps.map(([Icon, key]) => (
              <li key={key} className="flex items-center gap-3.5 text-body">
                <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] edge bg-paper">
                  <Icon className="size-5" />
                </span>
                <span>{rich(t(key), { b: (c) => <strong>{c}</strong> })}</span>
              </li>
            ))}
          </ol>
          <Button variant="secondary" className="h-12 bg-peach text-on-accent active:bg-peach" onClick={close}>
            {t('install:gotIt')}
          </Button>
        </BottomSheet>
      ) : null}
    </>
  )
}
