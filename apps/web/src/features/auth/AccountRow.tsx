import { Avatar } from '@/components/layout/Avatar'

/** Dòng ảnh + tên + email trên thẻ đăng nhập, để người dùng biết đang nói tới tài khoản nào. */
export function AccountRow({ name, email, avatarUrl }: { name: string; email: string; avatarUrl: string | null }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-md border-[1.5px] border-dashed border-line-soft bg-sunk px-3.5 py-2.5 text-left">
      <Avatar name={name} src={avatarUrl} size={36} className="text-[13px]" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-body font-semibold" title={name}>
          {name}
        </span>
        <span className="truncate text-label font-normal text-ink-soft" title={email}>
          {email}
        </span>
      </span>
    </div>
  )
}
