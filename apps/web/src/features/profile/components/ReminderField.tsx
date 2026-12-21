import { useId } from 'react'
import { Switch } from '@/components/ui/switch'
import { useT } from '@/lib/i18n'

const HOURS = Array.from({ length: 24 }, (_, h) => h)
export const DEFAULT_REMINDER_HOUR = 21

/** Nhắc viết qua email (ADR 0008): bật/tắt + giờ địa phương. `value` null = tắt. */
export function ReminderField({ value, onChange }: { value: number | null; onChange: (hour: number | null) => void }) {
  const id = useId()
  const t = useT()
  const on = value !== null
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={`${id}-on`} className="text-sm leading-[22px] font-semibold">
          {t('profile:reminder.label')}
        </label>
        <Switch id={`${id}-on`} checked={on} onCheckedChange={(c) => onChange(c ? DEFAULT_REMINDER_HOUR : null)} />
      </div>
      {on ? (
        <div className="flex items-center gap-2 text-sm">
          <label htmlFor={`${id}-hour`}>{t('profile:reminder.at')}</label>
          <select
            id={`${id}-hour`}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-10 rounded-[12px] border-[1.5px] border-stroke bg-paper px-3 tabular-nums focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {`${String(h).padStart(2, '0')}:00`}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <p className="text-label leading-5 font-normal text-ink-soft">{t(on ? 'profile:reminder.hintOn' : 'profile:reminder.hintOff')}</p>
    </div>
  )
}
