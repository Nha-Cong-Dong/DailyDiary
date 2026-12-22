import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '@/api/client'
import { PublicFrame } from '@/features/share/components/PublicFrame'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'

/** /r/:token — link "tắt nhắc viết" trong email (ADR 0008). Không cần đăng nhập; bấm nút mới tắt (POST). */
export function ReminderOff({ token }: { token: string }) {
  const t = useT()
  const off = useMutation({
    mutationFn: async () => {
      const { response } = await api.POST('/public/reminders/{token}/off', { params: { path: { token } } })
      if (response.status === 404) throw new Error('invalid')
      if (!response.ok) throw new Error('error')
    },
  })
  const done = off.isSuccess
  return (
    <PublicFrame title="Jotly" cta={false}>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center gap-4 p-6">
        <h1 className="text-2xl font-semibold">{t(done ? 'profile:reminder.off.done' : 'profile:reminder.off.title')}</h1>
        <p className="text-ink-soft">{t(done ? 'profile:reminder.off.doneBody' : 'profile:reminder.off.body')}</p>
        {off.isError ? (
          <Alert variant="destructive">
            <AlertDescription>
              {t(off.error.message === 'invalid' ? 'profile:reminder.off.invalid' : 'profile:reminder.off.error')}
            </AlertDescription>
          </Alert>
        ) : null}
        {done ? (
          <Button asChild>
            <Link to="/">{t('profile:reminder.off.home')}</Link>
          </Button>
        ) : (
          <Button onClick={() => off.mutate()} disabled={off.isPending}>
            {t('profile:reminder.off.button')}
          </Button>
        )}
      </main>
    </PublicFrame>
  )
}
