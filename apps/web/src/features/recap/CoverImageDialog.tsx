import { useEffect, useState } from 'react'
import { BottomSheet, SheetActions } from '@/components/diary/BottomSheet'
import { Button } from '@/components/ui/button'
import { monthVars, type MonthString } from '@/features/timeline/monthTimeline'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { FORMATS, renderCover, type CoverFormat } from './coverImage'
import { pageCount, type MonthScores } from './recap'

type Props = { month: MonthString; scores: MonthScores }

/** Hộp Lưu ảnh bìa (canvas "Kệ sổ, chi tiết"): chọn khổ và chữ, xem trước đúng ảnh sẽ lưu, rồi tải hoặc chia sẻ. */
export function CoverImageDialog({ open, onOpenChange, ...props }: Props & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useT()
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      layout="responsive"
      title={t('recap:image.title')}
      description={t('recap:image.privacy')}
      showDescription
      className="md:max-w-[min(820px,calc(100%-2rem))]"
    >
      <Picker {...props} />
    </BottomSheet>
  )
}

const FORMAT_KEYS = Object.keys(FORMATS) as CoverFormat[]
const SHAPE: Record<CoverFormat, string> = { portrait: 'h-[25px] w-5', story: 'h-[27px] w-[15px]', square: 'size-[22px]' }

/** Ảnh vẽ xong cho lựa chọn `key`; image null = trình duyệt không vẽ được. */
type Result = { key: string; image: { file: File; url: string } | null }

function Picker({ month, scores }: Props) {
  const t = useT()
  const [format, setFormat] = useState<CoverFormat>('portrait')
  const [withText, setWithText] = useState(true)
  const [result, setResult] = useState<Result | null>(null)
  const [shareFailed, setShareFailed] = useState(false)
  const count = pageCount(scores)
  const title = t('recap:month', monthVars(Number(month.slice(5))))
  const sub = t('recap:image.pages', { count })
  const key = `${format} ${withText} ${title} ${sub} ${scores.join()}`

  // Vẽ sẵn mỗi khi đổi lựa chọn: bảng chia sẻ của máy chỉ mở được ngay trong lúc bấm nút, không chờ vẽ.
  useEffect(() => {
    let stale = false
    let url: string | undefined
    renderCover({ scores, format, text: withText ? { title, sub } : null }).then(
      (blob) => {
        if (stale) return
        url = URL.createObjectURL(blob)
        setResult({ key, image: { url, file: new File([blob], `jotly-${month}-${format}.png`, { type: 'image/png' }) } })
      },
      () => {
        if (!stale) setResult({ key, image: null })
      },
    )
    return () => {
      stale = true
      if (url) URL.revokeObjectURL(url)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` gộp mọi lựa chọn và điểm trong tháng
  }, [key, month])

  const ready = result?.key === key ? result.image : null
  const failed = result?.key === key && !result.image
  const canShare = ready !== null && (navigator.canShare?.({ files: [ready.file] }) ?? false)

  async function share(file: File) {
    setShareFailed(false)
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setShareFailed(true)
    }
  }

  return (
    <div className="grid gap-5 md:grid-cols-[320px_minmax(0,1fr)] md:gap-8">
      <div aria-busy={!ready && !failed} className="flex h-[min(26dvh,320px)] items-center justify-center md:h-[400px]">
        {failed ? (
          <p role="alert" className="text-body text-destructive">
            {t('recap:image.error')}
          </p>
        ) : result?.image ? (
          <img
            src={result.image.url}
            alt={t('recap:cover', { count })}
            className="max-h-full max-w-full rounded-[10px] border-[1.5px] border-stroke"
          />
        ) : (
          <span aria-hidden="true" className="skeleton block aspect-[4/5] h-full" />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <fieldset>
          <legend className="sr-only">{t('recap:image.format')}</legend>
          <div className="grid grid-cols-3 gap-2">
            {FORMAT_KEYS.map((value) => (
              <label
                key={value}
                className="flex min-h-[76px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border-[1.5px] border-stroke bg-card px-1 text-center text-[15px] leading-5 font-semibold transition-colors duration-(--dur-fast) has-checked:bg-lavender has-checked:text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
              >
                <input type="radio" name="cover-format" value={value} checked={format === value} onChange={() => setFormat(value)} className="sr-only" />
                <span aria-hidden="true" className={cn('rounded-[3px] border-[1.5px] border-current', SHAPE[value])} />
                {t(`recap:image.formats.${value}`)}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="sr-only">{t('recap:image.content')}</legend>
          <div className="flex flex-col gap-2">
            {[true, false].map((value) => (
              <label key={String(value)} className="flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="cover-text"
                  checked={withText === value}
                  onChange={() => setWithText(value)}
                  className="mt-0.5 size-5 shrink-0 accent-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
                />
                <span>
                  <span className="block font-semibold">{t(value ? 'recap:image.withText' : 'recap:image.pattern')}</span>
                  <span className="block text-[15px] leading-[22px] text-ink-soft">
                    {value ? `${title}, ${sub}` : t('recap:image.patternHint')}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {shareFailed ? (
          <p role="alert" className="text-body text-destructive">
            {t('recap:image.shareError')}
          </p>
        ) : null}
        <SheetActions>
          {ready ? (
            <Button asChild variant="cta">
              <a href={ready.url} download={ready.file.name}>
                {t('recap:image.download')}
              </a>
            </Button>
          ) : (
            <Button variant="cta" disabled>
              {t('recap:image.download')}
            </Button>
          )}
          {canShare ? (
            <Button variant="secondary" onClick={() => share(ready.file)}>
              {t('recap:image.share')}
            </Button>
          ) : null}
        </SheetActions>
      </div>
    </div>
  )
}
