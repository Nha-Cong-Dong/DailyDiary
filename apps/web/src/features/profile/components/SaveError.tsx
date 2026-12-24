import { ApiError } from '@/api/client'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'

/** Báo một mục trong Hồ sơ chưa lưu được, ngay dưới mục đó. Đổi quá nhanh (429) thì nhắc nhẹ nhàng, không tô màu lỗi. */
export function SaveError({ error, message, onRetry }: { error: Error | null; message?: string; onRetry: () => void }) {
  const t = useT()
  if (!error) return null
  const tooFast = error instanceof ApiError && error.status === 429
  return (
    <Alert variant={tooFast ? 'default' : 'destructive'} className="animate-fade shadow-none">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <AlertDescription className="min-w-0 flex-[1_1_220px] text-sm leading-[22px]">
          {tooFast ? t('profile:saveFailed.tooFast') : (message ?? t('profile:name.saveError'))}
        </AlertDescription>
        <Button type="button" variant="secondary" size="sm" className="h-11" onClick={onRetry}>
          {t('profile:saveFailed.retry')}
        </Button>
      </div>
    </Alert>
  )
}
