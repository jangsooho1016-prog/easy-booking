import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { countBack } from '../lib/measure'
import { useSettings } from '../state/settings'
import { Progress, type Stage } from './Progress'
import { ScreenTools } from './ScreenTools'

type ScreenLayoutProps = {
  /** 진행 안내 단계. 시작·완료처럼 단계 밖 화면에서는 생략한다 */
  stage?: Stage
  /** 질문 위에 작게 띄우는 문맥 배지 (예: 오늘 날짜, 단계 안내 등) */
  eyebrow?: ReactNode
  /** 화면에 하나뿐인 질문 문장 */
  question: ReactNode
  /** 필요할 때만 쓰는 보조 설명 한 줄 */
  help?: ReactNode
  /** 선택 버튼 등 화면 본문 */
  children?: ReactNode
  /** 화면 아래쪽 안내 (연습용 번호 등) */
  note?: ReactNode
  /**
   * [말로 대답하기] (FR-33). 화면마다 내용 길이가 달라도 늘 같은 자리에 보이도록
   * 본문이 아니라 아래 고정 영역, "← 이전으로" 바로 위에 둔다.
   */
  voice?: ReactNode
  /** "← 이전으로" 동작. 없으면(시작 화면 등) 버튼을 그리지 않는다 */
  onBack?: () => void
}

/**
 * 모든 쉬운 모드 화면의 공통 틀 (PRD 4.3).
 * 부드러운 미스트 바탕(bg-canvas) 위에 순백 카드(bg-surface)가 자연스럽게 떠 보이는 구조.
 */
export function ScreenLayout({ stage, eyebrow, question, help, children, note, voice, onBack }: ScreenLayoutProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const location = useLocation()
  const { say } = useSettings()
  const sayRef = useRef(say)
  sayRef.current = say

  // 화면이 바뀌면(주소가 바뀌거나 같은 주소에서 다른 질문 화면이 열리면)
  // 1) 질문으로 초점을 옮겨 스크린리더가 새 질문부터 읽게 하고 (FR-32)
  // 2) 소리로 듣기가 켜져 있으면 질문을 읽는다 (FR-30, 되읽기 화면은 FR-14)
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
    const text = headingRef.current?.textContent ?? ''
    document.title = text ? `${text} - 쉬운예약` : '쉬운예약'
    sayRef.current(text)
  }, [location.key])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-canvas shadow-shell">
      <header className="px-gutter pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <ScreenTools />
        {stage && (
          <div className="mt-3">
            <Progress stage={stage} />
          </div>
        )}
      </header>

      <main className="flex flex-1 flex-col px-gutter pt-3 pb-8">
        {eyebrow && <div className="mb-2">{eyebrow}</div>}
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-question font-bold tracking-[-0.02em] text-ink focus:outline-none"
        >
          {question}
        </h1>
        {help && <div className="mt-2.5 text-body text-ink-muted">{help}</div>}
        {children && <div className="mt-5">{children}</div>}
        {note && <div className="mt-auto pt-8 text-body text-ink-muted">{note}</div>}
      </main>

      {(voice || onBack) && (
        <footer className="sticky bottom-0 z-10 flex flex-col gap-2.5 border-t border-border bg-surface/95 px-gutter pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-dock backdrop-blur-md">
          {voice}
          {onBack && (
            <button
              type="button"
              onClick={() => {
                countBack() // 측정 모드 (FR-34)
                onBack()
              }}
              className={
                'flex min-h-button w-full items-center justify-center gap-2 rounded-button ' +
                'border border-border bg-surface-subtle px-5 py-3 text-button font-semibold text-ink ' +
                'transition-[background-color,transform] duration-100 active:scale-[0.99] active:bg-border/60'
              }
            >
              <svg viewBox="0 0 24 24" className="size-[1.1em] shrink-0" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
              이전으로
            </button>
          )}
        </footer>
      )}
    </div>
  )
}
