import { useQueryClient } from '@tanstack/react-query'
import { Outlet } from 'react-router'
import { LogoMark } from '@/components/layout/Logo'
import { PlainFrame } from '@/components/layout/PlainFrame'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { confirmAppAccount, useAppAccountUnconfirmed } from '@/lib/install'
import { useMe } from '@/lib/profile'
import { forgetSignedInUser, useLogout } from '@/lib/session'
import { AccountRow } from './AccountRow'

/**
 * App cài từ trình duyệt dùng chung cookie với trình duyệt đó, nên mở lần đầu đã ở trong tài khoản dù chưa ai đăng nhập
 * trong app. Hỏi lại một lần trước khi hiện nhật ký. Chưa đăng nhập thì đi tiếp: RequireAuth đưa sang /login.
 */
export function AccountGate() {
  const unconfirmed = useAppAccountUnconfirmed()
  const { data: me } = useMe()
  const client = useQueryClient()
  const logout = useLogout()
  const t = useT()
  if (!unconfirmed || !me) return <Outlet />
  return (
    <PlainFrame>
      <div className="mx-auto flex w-full max-w-[460px] animate-land flex-col items-center gap-[18px] rounded-[28px] border-[1.5px] border-stroke bg-card px-[clamp(24px,5vw,44px)] pt-10 pb-8 text-center shadow-lg">
        <LogoMark size={72} />
        <div className="flex flex-col gap-2">
          <h1 className="text-title">{t('auth:appAccount.title')}</h1>
          <p className="text-body text-ink-soft">{t('auth:appAccount.text')}</p>
        </div>
        <AccountRow name={me.display_name} email={me.email} avatarUrl={me.avatar_url} />
        {logout.isError ? (
          <Alert variant="destructive">
            <AlertDescription>{t('auth:appAccount.failed')}</AlertDescription>
          </Alert>
        ) : null}
        <div className="mt-1 flex w-full flex-col gap-3">
          <Button className="h-[52px]" disabled={logout.isPending} onClick={confirmAppAccount}>
            {t('auth:appAccount.continue')}
          </Button>
          <Button
            variant="outline"
            className="h-[52px]"
            disabled={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSuccess: () => forgetSignedInUser(client) })}
          >
            {t('auth:appAccount.other')}
          </Button>
        </div>
        <p className="text-label font-normal text-ink-soft">{t('auth:appAccount.note')}</p>
      </div>
    </PlainFrame>
  )
}
