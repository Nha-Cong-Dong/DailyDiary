import { cn } from '@/lib/utils'

/**
 * Biểu tượng Jotly: mầm cây chữ J (thân mực, lá đào + lá sage). Màu lá cố định ở cả hai chế độ; nét mực theo
 * --icon-ink. Cỡ càng nhỏ viền lá càng dày để vẫn đọc được. Đổi hình thì sửa cả public/favicon.svg, app-icon.svg và PNG.
 */
export function LogoMark({ size = 34, className, title }: { size?: number; className?: string; title?: string }) {
  const strokeWidth = size >= 56 ? 4.5 : size >= 40 ? 5 : size >= 24 ? 6 : 7
  return (
    <svg
      width={size}
      height={size}
      viewBox="11 5.5 87 87"
      fill="none"
      stroke="var(--icon-ink)"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={className}
    >
      <path d="M57 42V64a18.5 18.5 0 0 1-37 0" strokeWidth={15} />
      <path d="M57 46C54 23 71 8 94 10C96 32 80 48 57 46Z" fill="#B3BCA1" />
      <path d="M57 46C57 28 42 16 22 20C23 38 38 49 57 46Z" fill="#F1BD90" />
    </svg>
  )
}

const SIZES = {
  sm: { mark: 28, text: 'text-xl' },
  md: { mark: 34, text: 'text-[22px]' },
  lg: { mark: 60, text: 'text-[44px]' },
} as const

/** Logo đầy đủ: biểu tượng + chữ "Jotly" (Young Serif, chỉ dùng ở đây). */
export function Logo({ size = 'md', className }: { size?: keyof typeof SIZES; className?: string }) {
  const s = SIZES[size]
  return (
    <span className={cn('inline-flex items-center', size === 'lg' ? 'gap-3' : 'gap-2', className)}>
      <LogoMark size={s.mark} />
      <span className={cn('font-brand leading-none tracking-[-0.01em]', s.text)}>Jotly</span>
    </span>
  )
}
