import { CircleCheck, Image } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FlagPicker } from '@/components/diary/FlagPicker'
import { PhotoUploader } from '@/components/diary/PhotoUploader'
import type { PhotoItem } from '@/components/diary/PhotoViewer'
import { countsTowardLimit, usePhotoUploads } from '@/components/diary/usePhotoUploads'
import { ScorePicker } from '@/components/diary/ScorePicker'
import { SubIconPicker } from '@/components/diary/SubIconPicker'
import { SyncStatus } from '@/components/diary/SyncStatus'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { flagName, type Score } from '@/lib/catalog'
import type { DraftFields } from '@/lib/storage'
import { addDays, longDateLabel, timeIn, todayIn, useNow } from '@/lib/date'
import { photoAccept } from '@/lib/image'
import { tierLimits } from '@/lib/limits'
import { readOfflineProfile, useUnreachable } from '@/lib/offline'
import { useMe, useProfile } from '@/lib/profile'
import { ConflictDialog } from './components/ConflictDialog'
import { KeywordEditor } from './components/KeywordEditor'
import { DayClock } from './components/DayClock'
import { GuideTour } from './components/GuideTour'
import { HeldDraftNotice } from './components/HeldDraftNotice'
import { LetterNotice } from '@/features/letters/LetterNotice'
import { RecapNotice } from '@/features/recap/RecapCard'
import { InstallInvite } from '@/features/install/InstallInvite'
import { LastYearCard } from '@/features/timeline/LastYearCard'
import { WeekStrip } from './components/WeekStrip'
import { toDayEntry, type DayEntry } from './entries'
import { deletePhoto, makeUploadPhoto, reorderPhotos } from './uploadPhoto'
import { OfflineToday } from './OfflineToday'
import { useAutosave } from './useAutosave'
import { useDay } from './useDay'
import { isReplayTour, markTourSeen, tourSeen, tourStepsFor, type TourStep } from './tour'
import { useRecentDays, wasAway } from './useRecentDays'
import { t as i18nT, useT } from '@/lib/i18n'

const chipClass =
  'press inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-dashed border-stroke px-3 text-[13px] font-medium focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-70 sm:h-9 sm:text-sm pointer-fine:hover:bg-secondary'

/**
 * Màn "Hôm nay": dải 24 giờ, chấm điểm trước, 7 ngày qua kèm chuỗi ngay dưới để thấy con dấu rơi vào ô hôm nay, các trường khác mở ra sau và đều không bắt buộc.
 * Chấm điểm là lưu ngay (PUT /entries/{hôm nay}); các trường khác tự lưu (nháp sau 1 s, máy chủ sau 4 s, F-06);
 * nút Lưu ngay chỉ để lưu ngay.
 */
export function TodayEntry() {
  const t = useT()
  const { timeZone } = useProfile()
  const now = useNow()
  const today = todayIn(timeZone, now)
  const day = useDay(today)
  const { data: entry, isPending, isError } = day
  // Đang dùng thì mất mạng mà trang hôm nay chưa kịp tải: viết vào kho nháp như lúc mở app khi mất mạng.
  if (useUnreachable(day)) {
    const profile = readOfflineProfile()
    if (profile) return <OfflineToday profile={profile} />
  }
  if (isPending) {
    return (
      <p role="status" className="mx-auto w-full max-w-[640px] text-ink-soft">
        {t('entry:today.opening')}
      </p>
    )
  }
  if (isError) {
    return (
      <Alert variant="destructive" className="mx-auto w-full max-w-[640px]">
        <AlertDescription>{t('entry:today.openFailed')}</AlertDescription>
      </Alert>
    )
  }
  // key theo ngày: qua nửa đêm thì form bắt đầu lại cho ngày mới.
  return <TodayForm key={today} today={today} now={now} initial={entry ?? null} />
}

/** Ngày gọn "14/12"; khác năm thì kèm năm. */
function shortDay(date: string, today: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return today.startsWith(`${y}-`) ? i18nT('entry:fmt.dayMonth', { d, m }) : i18nT('entry:fmt.dayMonthYear', { d, m, y })
}

function TodayForm({ today, now, initial }: { today: string; now: Date; initial: DayEntry | null }) {
  const t = useT()
  const { timeZone, iconSetId } = useProfile()
  const { data: me } = useMe()
  const limits = tierLimits()
  const ids = useId()
  const { data: recent } = useRecentDays(today)

  const [record, setRecord] = useState<DayEntry | null>(initial)
  const [score, setScore] = useState<Score | null>(initial?.score ?? null)
  const [sub, setSub] = useState<string | null>(initial?.sub_icon ?? null)
  const [flag, setFlag] = useState<string | null>(initial?.flag_color ?? null)
  const [title, setTitle] = useState(initial?.title ?? '')
  const [content, setContent] = useState(initial?.content ?? '')
  const [keywords, setKeywords] = useState<string[]>(initial?.keywords ?? [])
  // Vừa chấm trên màn này: đóng dấu vào ô hôm nay. Mở lại trang đã ghi thì đứng yên.
  const [picked, setPicked] = useState(false)
  // Hướng dẫn: tự mở cho người chưa từng ghi ngày nào trước hôm nay, hoặc mở lại từ Hồ sơ.
  const location = useLocation()
  const navigate = useNavigate()
  const replay = isReplayTour(location.state)
  const [tourStep, setTourStep] = useState<TourStep>(replay ? 'score' : 'welcome')
  const [tourClosed, setTourClosed] = useState(tourSeen)
  const tourOpen = replay || (!tourClosed && recent?.last === null)
  const closeTour = useCallback(() => {
    markTourSeen()
    setTourClosed(true)
    setTourStep('score')
    if (replay) void navigate('.', { replace: true, state: null })
  }, [navigate, replay, setTourStep])
  const [showSub, setShowSub] = useState(false)
  const [showFlag, setShowFlag] = useState(false)
  const scoredAt = record ? new Date(record.created_at) : null

  // Ảnh (Bước 7): màn này tự lưu nên thêm ảnh là gắn vào trang ngay, bấm × là xóa ngay. Cần trang đã có (đã chấm điểm).
  const client = useQueryClient()
  const syncPhotos = useCallback(
    (photos: PhotoItem[]) => {
      setRecord((r) => (r ? { ...r, photos } : r))
      client.setQueryData<DayEntry | null>(['entries', today], (old) => (old ? { ...old, photos } : old))
    },
    [client, today],
  )
  const upload = useMemo(() => makeUploadPhoto(today, (next) => syncPhotos(next.photos)), [syncPhotos, today])
  const uploads = usePhotoUploads(initial?.photos ?? [], upload, {
    onRemoveDone: useCallback(
      (photo: PhotoItem) => {
        void deletePhoto(photo.id).then(() => void client.invalidateQueries({ queryKey: ['entries', today] }))
      },
      [client, today],
    ),
  })
  // Nhiều ảnh tải song song: ảnh nào xác nhận trước đứng trước trên máy chủ. Tải xong hết thì chốt lại đúng
  // thứ tự người dùng đã chọn (thứ tự ô).
  const tileOrder = uploads.photos.map((p) => p.id).join('|')
  const serverOrder = record?.photos.map((p) => p.id).join('|') ?? ''
  useEffect(() => {
    if (uploads.uploading || !tileOrder || tileOrder === serverOrder) return
    const ids = tileOrder.split('|')
    const onServer = new Set(serverOrder.split('|'))
    if (ids.length !== onServer.size || !ids.every((id) => onServer.has(id))) return
    reorderPhotos(today, ids).then((next) => syncPhotos(toDayEntry(next).photos), () => {})
  }, [uploads.uploading, tileOrder, serverOrder, today, syncPhotos])
  const photoInput = useRef<HTMLInputElement>(null)
  const photoCount = uploads.tiles.filter(countsTowardLimit).length

  const autosave = useAutosave({
    date: today,
    record: initial,
    mode: 'auto',
    onLoad: (f) => {
      setScore(f.score as Score)
      setSub(f.sub_icon)
      setFlag(f.flag_color)
      setTitle(f.title)
      setContent(f.content)
      setKeywords(f.keywords)
    },
    onSaved: setRecord,
  })
  const fields: DraftFields | null = score ? { score, sub_icon: sub, flag_color: flag, title, content, keywords } : null
  const fieldsKey = JSON.stringify(fields)
  const { change } = autosave
  // Mỗi lần gõ: hẹn ghi nháp và đồng bộ (bộ máy tự bỏ qua khi không có gì đổi).
  useEffect(() => change(fieldsKey === 'null' ? null : (JSON.parse(fieldsKey) as DraftFields)), [change, fieldsKey])

  // Chấm (hoặc đổi) điểm: lưu ngay, cùng các trường đang có.
  function pick(next: Score) {
    setPicked(true)
    if (tourStep === 'score') setTourStep('week')
    setScore(next)
    void autosave.saveNow({ score: next, sub_icon: sub, flag_color: flag, title, content, keywords })
  }

  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-[22px] md:gap-8">
      <HeldDraftNotice />
      <LetterNotice today={today} />
      {tourOpen ? null : <RecapNotice today={today} />}
      {!initial && recent?.last && wasAway(recent, today) ? (
        <aside className="flex items-center justify-between gap-3 rounded-[14px] border-[1.5px] border-stroke bg-sage-soft px-3.5 py-3 text-sm leading-5">
          <p>
            <span className="block font-semibold">{t('entry:welcomeBack.title')}</span>
            {t('entry:welcomeBack.last', { date: shortDay(recent.last, today) })}
          </p>
          <Link
            to={`/day/${addDays(today, -1)}/backfill`}
            className="press inline-flex min-h-11 shrink-0 items-center rounded-[12px] border-[1.5px] border-stroke bg-card px-3.5 font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {t('entry:welcomeBack.backfill')}
          </Link>
        </aside>
      ) : null}
      <section aria-labelledby={`${ids}-q`} className="flex flex-col gap-4 md:gap-5">
        <DayClock timeZone={timeZone} now={now} />
        <div className="flex flex-col gap-1 md:gap-1.5">
          <p className="text-[13px] leading-5 text-ink-soft md:text-sm md:leading-[22px]">
            <span className="md:hidden">{longDateLabel(today, false)}</span>
            <span className="hidden md:inline">{longDateLabel(today)}</span>
          </p>
          <h1 id={`${ids}-q`} className="text-[25px] leading-8 font-bold md:text-[clamp(28px,3vw,34px)] md:leading-[1.25]">
            {t('entry:today.question')}
          </h1>
        </div>
        <div role="group" data-tour="score" aria-label={t('entry:today.scoreGroup')}>
          <ScorePicker
            iconSetId={iconSetId}
            value={score}
            onChange={pick}
            caption="label"
            className="gap-1.5 sm:gap-3"
            iconClassName="size-10 md:size-[52px]"
          />
          <p aria-hidden="true" className="mt-2 flex justify-between px-0.5 text-[13px] leading-[18px] text-ink-soft">
            <span>{t('entry:today.lowest')}</span>
            <span>{t('entry:today.highest')}</span>
          </p>
        </div>
        <WeekStrip
          today={today}
          iconSetId={iconSetId}
          todayScore={score}
          todaySub={sub}
          joined={me ? todayIn(timeZone, new Date(me.joined_at)) : today}
          stamp={picked}
          stampLate={tourOpen}
          recent={recent}
        />
        <SyncStatus
          // Lần lưu đầu (vừa chấm điểm) đọc là "Đã ghi lại hôm nay lúc…"; các lần sau mới là "Đã lưu lúc…".
          status={autosave.status.kind === 'saved' && record?.updated_at === record?.created_at ? { kind: 'idle' } : autosave.status}
          timeZone={timeZone}
          onRetry={autosave.retry}
          fallback={
            record && scoredAt ? (
              <>
                <CircleCheck className="size-[18px] shrink-0" aria-hidden="true" />
                {t('entry:today.recorded', { time: timeIn(timeZone, scoredAt) })}
              </>
            ) : (
              <span className="text-ink-soft">{t('entry:today.ratePrompt')}</span>
            )
          }
        />
        {autosave.restored ? (
          <p className="text-[13px] leading-5 text-ink-soft">{t('entry:today.restored')}</p>
        ) : null}
      </section>

      {score ? (
        <section
          aria-labelledby={`${ids}-more`}
          className="flex flex-col gap-[18px] rounded-[20px] border-[1.5px] border-stroke bg-card px-4 py-[18px] shadow-sm md:gap-6 md:rounded-lg md:p-7 md:shadow-md"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2 id={`${ids}-more`} className="text-lg leading-[26px] font-semibold md:text-xl md:leading-7">
              {t('entry:addMore')}
            </h2>
            <span className="text-xs leading-[18px] text-ink-soft md:text-[13px] md:leading-5">{t('entry:optional')}</span>
          </div>

          <div data-tour="write" className="flex flex-col gap-3">
            <label htmlFor={`${ids}-title`} className="-mb-1.5 text-[13px] leading-5 font-semibold md:text-sm">
              {t('entry:today.titleLabel')}
            </label>
            <Input
              id={`${ids}-title`}
              value={title}
              maxLength={limits.entry.title_max}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('entry:today.titlePlaceholder')}
              className="h-[46px] bg-paper font-heading text-lg font-semibold md:h-12"
            />
            <label htmlFor={`${ids}-body`} className="-mb-1.5 text-[13px] leading-5 font-semibold md:text-sm">
              {t('entry:today.contentLabel')}
            </label>
            <Textarea
              id={`${ids}-body`}
              value={content}
              maxLength={limits.entry.content_max}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t('entry:today.contentPlaceholder')}
              rows={4}
              className="min-h-[124px] bg-paper text-base leading-7 md:min-h-[162px] md:text-lg md:leading-[30px]"
            />
          </div>

          <div data-tour="extras" className="flex flex-wrap items-start gap-2">
            <button type="button" aria-expanded={showSub} aria-controls={`${ids}-sub`} onClick={() => setShowSub((v) => !v)} className={chipClass}>
              {t('entry:today.icon')}
              {sub ? <span aria-hidden="true">{sub}</span> : null}
            </button>
            <button type="button" aria-expanded={showFlag} aria-controls={`${ids}-flag`} onClick={() => setShowFlag((v) => !v)} className={chipClass}>
              {t('entry:today.flag')}
              {flag ? ` · ${flagName(flag)}` : null}
            </button>
            <KeywordEditor keywords={keywords} onChange={setKeywords} />
            {/* Nén trên trình duyệt + tải thẳng lên kho ảnh; chờ lần lưu đầu (vừa chấm điểm) xong mới có trang để gắn. */}
            <button
              type="button"
              disabled={!record || photoCount >= limits.photos.per_day_max}
              title={record ? undefined : t('entry:today.photoWait')}
              onClick={() => photoInput.current?.click()}
              className={chipClass}
            >
              <Image className="size-4" aria-hidden="true" />
              {t('entry:today.photoButton', { n: photoCount, max: limits.photos.per_day_max })}
            </button>
            <input
              ref={photoInput}
              type="file"
              multiple
              accept={photoAccept()}
              aria-label={t('entry:today.photoInput')}
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? [])
                e.target.value = ''
                if (files.length) uploads.addFiles(files)
              }}
            />
          </div>
          <fieldset id={`${ids}-sub`} hidden={!showSub} className="min-w-0">
            <legend className="sr-only">{t('entry:today.icon')}</legend>
            {/* Điện thoại: một hàng cuộn ngang. Máy tính: lưới gói gọn ba hàng, cuộn dọc khi danh sách dài. */}
            <SubIconPicker
              value={sub}
              onChange={setSub}
              className="-mx-4 flex-nowrap overflow-x-auto px-4 pt-0.5 pb-1.5 md:mx-0 md:max-h-[154px] md:flex-wrap md:overflow-x-visible md:overflow-y-auto md:px-0.5"
            />
          </fieldset>
          <fieldset id={`${ids}-flag`} hidden={!showFlag} className="min-w-0">
            <legend className="sr-only">{t('entry:today.flag')}</legend>
            <FlagPicker value={flag} onChange={setFlag} compact />
          </fieldset>
          {uploads.tiles.length ? <PhotoUploader uploads={uploads} labelledBy={`${ids}-more`} /> : null}

          <div className="flex flex-col gap-3 border-line-soft pt-0 md:flex-row-reverse md:items-center md:justify-between md:border-t-[1.5px] md:border-dashed md:pt-[18px]">
            <Button
              variant="outline"
              onClick={() => void autosave.flush()}
              disabled={autosave.status.kind === 'saving'}
              className="h-12 md:h-11 md:px-[22px]"
            >
              {autosave.status.kind === 'saving' ? t('entry:saving') : t('entry:today.saveNow')}
            </Button>
            <span className="text-center text-xs leading-[18px] text-ink-soft tabular-nums md:text-[13px] md:leading-5">
              {scoredAt ? t('entry:today.created', { time: timeIn(timeZone, scoredAt) }) : null}
            </span>
          </div>
          <p className="text-[13px] leading-5 text-ink-soft">{t('entry:today.autosave')}</p>
        </section>
      ) : null}

      <ConflictDialog conflict={autosave.conflict} onKeepMine={autosave.keepMine} onTakeTheirs={autosave.takeTheirs} />

      <LastYearCard today={today} />
      {tourOpen || !record || !recent ? null : <InstallInvite pages={Object.keys(recent.days).length + 1} />}
      {tourOpen ? (
        <GuideTour steps={tourStepsFor(replay, Boolean(score))} step={tourStep} waiting={tourStep === 'score' && !score && !replay} onStep={setTourStep} onClose={closeTour} />
      ) : null}
    </div>
  )
}
