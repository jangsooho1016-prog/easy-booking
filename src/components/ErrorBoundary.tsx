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
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center bg-surface px-gutter py-10">
        <h1 className="text-question font-bold text-ink">화면을 여는 중에 문제가 생겼어요.</h1>
        <p className="mt-3 text-body text-ink-muted">
          걱정하지 마세요. 아래 버튼을 누르면 처음 화면으로 안전하게 돌아갈 수 있어요.
        </p>
        <div className="mt-8 flex flex-col gap-button-gap">
          <button
            type="button"
            onClick={this.goHome}
            className="flex min-h-button w-full items-center justify-center rounded-button bg-primary px-5 py-3 text-button font-semibold text-surface active:bg-primary-pressed"
          >
            처음으로 돌아가기
          </button>
          <button
            type="button"
            onClick={this.resetAndGoHome}
            className="flex min-h-button w-full items-center justify-center rounded-button border-[3px] border-primary bg-surface px-5 py-3 text-button font-semibold text-primary active:bg-canvas"
          >
            저장된 진행 내용 지우고 다시 시작
          </button>
        </div>
      </div>
    )
  }
}
