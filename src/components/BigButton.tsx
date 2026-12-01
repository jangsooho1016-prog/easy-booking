import type { ComponentProps, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

type BigButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** primary = 채운 색(주 버튼), secondary = 순백 카드형(보조 버튼), danger = 되돌리기 어려운 행동 */
  variant?: Variant
  /** 버튼의 주 문구. 행동의 결과가 드러나게 쓴다 (예: "맞아요", "다시 고를게요") */
  children: ReactNode
  /** 둘째 줄 설명 (병원 카드의 진료 과목·동네 등). 있으면 글자를 왼쪽 정렬한다 */
  description?: ReactNode
  /** 앞 단계에서 이미 고른 선택지. 색만이 아니라 "고른 것" 글자로도 표시한다 (FR-25, 원칙 5) */
  selected?: boolean
  /** 글자 왼쪽에 놓을 그림 (의사 아바타, 배지 등) */
  leading?: ReactNode
}

const base =
  'relative flex w-full min-h-button flex-col justify-center rounded-button px-5 py-3.5 ' +
  'text-button font-semibold transition-[background-color,border-color,transform,box-shadow] duration-150 ' +
  'active:scale-[0.99] disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-subtle ' +
  'disabled:text-ink-muted disabled:shadow-none disabled:active:scale-100'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-surface shadow-primary active:bg-primary-pressed',
  secondary: 'border-[1.5px] border-border bg-surface text-ink shadow-card active:bg-surface-subtle',
  danger: 'bg-danger text-surface shadow-card active:bg-danger-pressed',
}

export function BigButton({
  variant = 'primary',
  description,
  selected = false,
  leading,
  className = '',
  children,
  type = 'button',
  ...rest
}: BigButtonProps) {
  const isCard = Boolean(description || leading)
  const align = isCard ? 'items-start text-left' : 'items-center text-center'
  const showChevron = variant === 'secondary' && isCard && !rest.disabled

  const look = selected
    ? variant === 'secondary'
      ? 'border-[2.5px] border-primary bg-primary-soft text-ink shadow-card active:bg-primary-soft'
      : `${variants[variant]} ring-4 ring-primary/25`
    : variants[variant]

  return (
    <button
      type={type}
      aria-pressed={rest['aria-pressed'] ?? (selected || undefined)}
      className={`${base} ${look} ${align} ${className}`}
      {...rest}
    >
      {selected && (
        <span
          className={
            'mb-1.5 inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-body leading-snug font-bold ' +
            (variant === 'secondary' ? 'bg-primary text-surface' : 'bg-surface text-primary')
          }
        >
          <span aria-hidden="true">✓</span> 고른 것
        </span>
      )}
      <span className={isCard ? 'flex w-full items-center justify-between gap-3' : 'contents'}>
        <span className={leading ? 'flex min-w-0 flex-1 items-center gap-3' : 'min-w-0 flex-1'}>
          {leading}
          <span className="min-w-0">{children}</span>
        </span>
        {showChevron && (
          <svg
            viewBox="0 0 24 24"
            className="size-[1.15em] shrink-0 text-primary"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        )}
      </span>
      {description && (
        <span
          className={
            'mt-1 text-body font-normal ' +
            (variant === 'secondary' ? 'text-ink-muted' : 'text-surface/95')
          }
        >
          {description}
        </span>
      )}
    </button>
  )
}
