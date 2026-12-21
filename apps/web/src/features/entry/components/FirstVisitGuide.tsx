import { HeartHandshake, LayoutGrid, List, Search, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'

const STORAGE_KEY = 'jotly:guide-dismissed'

const PLACES: { to: string; icon: LucideIcon; key: 'timeline' | 'pixels' | 'search' | 'social' }[] = [
  { to: '/timeline', icon: List, key: 'timeline' },
  { to: '/pixels', icon: LayoutGrid, key: 'pixels' },
  { to: '/search', icon: Search, key: 'search' },
  { to: '/social', icon: HeartHandshake, key: 'social' },
]

function seen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return true // trình duyệt chặn bộ nhớ: không làm phiền mỗi lần mở
  }
}

/** Lần đầu mở Hôm nay: chỉ ra các màn nhìn lại (UX audit 21/12/2026). Đóng một lần là không hiện lại trên máy này. */
export function FirstVisitGuide() {
  const t = useT()
  const [open, setOpen] = useState(() => !seen())
  if (!open) return null
  const close = () => {
    try {
      localStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // bỏ qua: chỉ hiện lại lần sau
    }
    setOpen(false)
  }
  return (
    <section
      aria-labelledby="first-visit-guide"
      className="flex animate-rise flex-col gap-3 rounded-[20px] border-[1.5px] border-dashed border-stroke bg-card px-4 py-4 md:p-6"
    >
      <h2 id="first-visit-guide" className="text-lg leading-[26px] font-semibold">
        {t('entry:guide.title')}
      </h2>
      <ul className="flex flex-col gap-1">
        {PLACES.map(({ to, icon: Icon, key }) => (
          <li key={key}>
            <Link
              to={to}
              onClick={close}
              className="press flex min-h-11 items-center gap-3 rounded-[12px] px-2 py-1.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus pointer-fine:hover:bg-secondary"
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="text-sm leading-5">
                <span className="font-semibold">{t(`entry:guide.${key}.name`)}</span>
                <span className="text-ink-soft"> · {t(`entry:guide.${key}.text`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="self-start" onClick={close}>
        {t('entry:guide.dismiss')}
      </Button>
    </section>
  )
}
