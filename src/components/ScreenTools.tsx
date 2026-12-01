import { useEffect, useId, useRef, useState } from 'react'
import { speak, speechSupported } from '../lib/speech'
import { FONT_SCALES, useSettings } from '../state/settings'
import { BigButton } from './BigButton'
import { ButtonStack } from './ButtonStack'

const toolTile =
  'flex min-h-button w-full flex-col items-center justify-center gap-1 rounded-button px-2 py-2 text-center ' +
  'text-button leading-[1.25] font-bold transition-[background-color,transform,box-shadow] duration-100 ' +
  'active:scale-[0.98]'

/**
 * 화면 상단 도구 바 (PRD 4.3).
 * 2열 대칭 타일로 배치하고 아이콘을 상태 배지 옆에 두어,
 * 360px 화면과 큰 글씨 설정에서도 "소리로 듣기" / "글씨 크기"가 깔끔하게 정렬된다.
 */
export function ScreenTools() {
  const { tts, setTts, fontScale, setFontScale } = useSettings()
  const [open, setOpen] = useState(false)
  const fontButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const current = FONT_SCALES.find((s) => s.value === fontScale) ?? FONT_SCALES[0]
  const canSpeak = speechSupported()

  // 열리면 고른 것(없으면 첫 선택지)으로 초점을 옮기고, Esc로 닫는다
  useEffect(() => {
    if (!open) return
    const target =
      panel.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]') ??
      panel.current?.querySelector<HTMLButtonElement>('button')
    target?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        fontButton.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggleTts = () => {
    const next = !tts
    setTts(next)
    // 켜자마자 지금 화면의 질문을 읽어 켜졌다는 것을 바로 알 수 있게 한다
    if (next) speak(document.querySelector('h1')?.textContent ?? '')
  }

  const choose = (value: (typeof FONT_SCALES)[number]['value']) => {
    setFontScale(value)
    setOpen(false)
    fontButton.current?.focus()
  }

  const closePanel = () => {
    setOpen(false)
    fontButton.current?.focus()
  }

  return (
    <div>
      <div className={canSpeak ? 'grid grid-cols-2 gap-2' : 'flex justify-end'}>
        {canSpeak && (
          <button
            type="button"
            onClick={toggleTts}
            aria-pressed={tts}
            className={
              `${toolTile} ` +
              (tts
                ? 'bg-primary text-surface shadow-primary'
                : 'border border-border bg-surface text-ink shadow-card active:bg-surface-subtle')
            }
          >
            <span className="break-keep">소리로 듣기</span>
            <span
              className={
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-body leading-[1.3] font-semibold whitespace-nowrap ' +
                (tts ? 'bg-surface/20 text-surface' : 'bg-surface-subtle text-ink-muted')
              }
            >
              <svg
                viewBox="0 0 24 24"
                className="size-[0.95em] shrink-0"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                {tts ? (
                  <>
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </>
                ) : (
                  <line x1="22" y1="9" x2="16" y2="15" />
                )}
              </svg>
              <span>{tts ? '켜짐' : '꺼짐'}</span>
            </span>
          </button>
        )}

        <button
          ref={fontButton}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className={
            `${toolTile} ` +
            (open
              ? 'border-2 border-primary bg-primary-soft text-primary shadow-card'
              : 'border border-border bg-surface text-ink shadow-card active:bg-surface-subtle')
          }
        >
          <span className="break-keep">글씨 크기</span>
          <span className="inline-flex max-w-full items-center justify-center rounded-full bg-primary-soft px-2 py-0.5 text-body leading-[1.3] font-semibold whitespace-nowrap text-primary">
            {current.label}
          </span>
        </button>
      </div>

      {open && (
        <div
          ref={panel}
          id={panelId}
          role="region"
          aria-label="글씨 크기 선택"
          className="mt-3 rounded-card border border-border bg-surface p-4 shadow-card"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-body font-bold text-ink">글씨 크기를 골라 주세요.</p>
          </div>
          <ButtonStack label="글씨 크기" instant>
            {FONT_SCALES.map((s) => (
              <BigButton
                key={s.value}
                variant="secondary"
                selected={s.value === fontScale}
                onClick={() => choose(s.value)}
              >
                {s.label}
              </BigButton>
            ))}
            <BigButton variant="secondary" onClick={closePanel}>
              닫기
            </BigButton>
          </ButtonStack>
        </div>
      )}
    </div>
  )
}
