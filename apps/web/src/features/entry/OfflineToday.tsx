import { useEffect, useId, useState } from 'react'
import { ScorePicker } from '@/components/diary/ScorePicker'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { Score } from '@/lib/catalog'
import { longDateLabel, todayIn, useNow } from '@/lib/date'
import { useT } from '@/lib/i18n'
import { tierLimits } from '@/lib/limits'
import type { OfflineProfile } from '@/lib/offline'
import { loadDraft, saveDraft, type DraftFields } from '@/lib/storage'

const EMPTY: DraftFields = { score: 0, sub_icon: null, flag_color: null, title: '', content: '', keywords: [] }

/**
 * Trang hôm nay khi chưa nối được máy chủ (canvas Jotly trên điện thoại): chấm điểm, tiêu đề, nội dung. Ghi thẳng vào kho
 * nháp; có mạng thì lib/pendingDrafts hoặc màn Hôm nay gửi lên. Không biết máy chủ đã có trang hôm nay chưa, nên nói trước
 * là Jotly sẽ hỏi nếu có hai bản.
 */
export function OfflineToday({ profile }: { profile: OfflineProfile }) {
  const today = todayIn(profile.timeZone, useNow())
  // key theo ngày: qua nửa đêm thì sang trang mới.
  return <OfflineForm key={today} today={today} profile={profile} />
}

function OfflineForm({ today, profile: { userKey, iconSetId } }: { today: string; profile: OfflineProfile }) {
  const t = useT()
  const ids = useId()
  const limits = tierLimits().entry
  const [draft, setDraft] = useState<{ fields: DraftFields; base: string | null } | null>(null)
  const [kept, setKept] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    void loadDraft(userKey, today).then((d) => {
      if (cancelled) return
      setDraft({ fields: d?.fields ?? EMPTY, base: d?.baseUpdatedAt ?? null })
      if (d) setKept(true)
    })
    return () => {
      cancelled = true
    }
  }, [today, userKey])

  if (!draft) return null
  const { fields, base } = draft

  // Ghi ngay từng thay đổi, không hẹn giờ: có mạng lại là màn này bị thay bằng màn Hôm nay bất cứ lúc nào.
  function edit(patch: Partial<DraftFields>) {
    const next = { ...fields, ...patch }
    setDraft({ fields: next, base })
    void saveDraft(userKey, today, next, base, 'now').then(setKept)
  }

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-[22px]">
      <div className="flex flex-col gap-1">
        <p className="text-[13px] leading-5 text-ink-soft md:text-sm">{longDateLabel(today)}</p>
        <h1 className="text-[25px] leading-8 font-bold md:text-[clamp(28px,3vw,34px)] md:leading-[1.25]">{t('entry:today.question')}</h1>
      </div>
      <div role="group" aria-label={t('entry:today.scoreGroup')}>
        <ScorePicker
          iconSetId={iconSetId}
          value={(fields.score || null) as Score | null}
          onChange={(score) => edit({ score })}
          caption="label"
          className="gap-1.5 sm:gap-3"
          iconClassName="size-10 md:size-[52px]"
        />
      </div>
      {fields.score ? (
        <>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${ids}-title`} className="text-sm font-semibold">
              {t('entry:today.titleLabel')}
            </label>
            <Input
              id={`${ids}-title`}
              value={fields.title}
              maxLength={limits.title_max}
              onChange={(e) => edit({ title: e.target.value })}
              placeholder={t('entry:today.titlePlaceholder')}
              className="h-12"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${ids}-body`} className="text-sm font-semibold">
              {t('entry:today.contentLabel')}
            </label>
            <Textarea
              id={`${ids}-body`}
              value={fields.content}
              maxLength={limits.content_max}
              onChange={(e) => edit({ content: e.target.value })}
              placeholder={t('entry:today.contentPlaceholder')}
              rows={4}
              className="min-h-[124px] text-base leading-7"
            />
          </div>
        </>
      ) : null}
      <div className="flex flex-col gap-1">
        <p role="status" className="flex items-center gap-2 text-sm leading-5">
          {kept === null ? (
            <span className="text-ink-soft">{t('entry:offline.prompt')}</span>
          ) : kept ? (
            <>
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full border-[1.5px] border-stroke bg-peach" />
              {t('entry:offline.kept')}
            </>
          ) : (
            <strong className="font-semibold text-danger">{t('entry:offline.notKept')}</strong>
          )}
        </p>
        {kept ? <p className="text-[13px] leading-5 text-ink-soft">{t('entry:offline.maybeTwo')}</p> : null}
      </div>
    </div>
  )
}
