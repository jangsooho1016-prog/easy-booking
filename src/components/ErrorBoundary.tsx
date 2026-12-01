import { Component, type ReactNode } from 'react'
import { remove } from '../lib/storage'

type State = { hasError: boolean }

/**
 * 예상치 못한 화면 오류가 생겼을 때 흰 화면으로 멈추지 않도록 막아 준다.
 * 고령층 친화 문구와 큰 복구 버튼을 보여 준다.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  private goHome = () => {
    window.location.assign('/')
  }

  private resetAndGoHome = () => {
    remove('draft')
    remove('draft-route')
    window.location.assign('/')
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center bg-canvas px-gutter py-10 shadow-shell">
        <div className="rounded-card border border-border bg-surface p-6 shadow-card">
          <div
            aria-hidden="true"
            className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary"
          >
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h1 className="text-question font-bold tracking-[-0.02em] text-ink">화면을 여는 중에 문제가 생겼어요.</h1>
          <p className="mt-3 text-body text-ink-muted">
            걱정하지 마세요. 아래 버튼을 누르면 처음 화면으로 안전하게 돌아갈 수 있어요.
          </p>
          <div className="mt-7 flex flex-col gap-button-gap">
            <button
              type="button"
              onClick={this.goHome}
              className="flex min-h-button w-full items-center justify-center rounded-button bg-primary px-5 py-3 text-button font-semibold text-surface shadow-primary active:bg-primary-pressed"
            >
              처음으로 돌아가기
            </button>
            <button
              type="button"
              onClick={this.resetAndGoHome}
              className="flex min-h-button w-full items-center justify-center rounded-button border border-border bg-surface-subtle px-5 py-3 text-button font-semibold text-ink active:bg-border/60"
            >
              저장된 진행 내용 지우고 다시 시작
            </button>
          </div>
        </div>
      </div>
    )
  }
}
