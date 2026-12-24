import { AppWindow, ArrowDownToLine, EllipsisVertical, ExternalLink, Link2, Plus, Share, SquarePlus, type LucideIcon } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { rich } from '@/lib/rich'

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
  desktop: [
    [AppWindow, 'install:desktop.browser'],
    [ArrowDownToLine, 'install:desktop.icon'],
    [Plus, 'install:desktop.confirm'],
  ],
  inApp: [
    [EllipsisVertical, 'install:inApp.menu'],
    [ExternalLink, 'install:inApp.open'],
    [Link2, 'install:inApp.copy'],
  ],
} as const satisfies Record<string, readonly (readonly [LucideIcon, string])[]>

/** Các bước làm bằng tay: thêm lên màn hình chính, cài trên máy tính, hoặc thoát khỏi trình duyệt của Zalo, Facebook. */
export function InstallSteps({ way }: { way: keyof typeof STEPS }) {
  const t = useT()
  return (
    <ol className="flex flex-col gap-3">
      {STEPS[way].map(([Icon, key]) => (
        <li key={key} className="flex items-center gap-3.5 text-body">
          <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] edge bg-paper">
            <Icon className="size-5" />
          </span>
          <span>{rich(t(key), { b: (c) => <strong>{c}</strong> })}</span>
        </li>
      ))}
    </ol>
  )
}
