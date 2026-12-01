import { useNavigate, useSearchParams } from 'react-router'
import { BigButton } from '../components/BigButton'
import { ButtonStack } from '../components/ButtonStack'
import { ScreenLayout } from '../components/ScreenLayout'
import { VoiceYesNo } from '../components/VoiceAnswer'
import { useGoBack } from '../hooks/useGoBack'
import { now } from '../lib/time'
import { useSettings } from '../state/settings'

function BrandEyebrow({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1 text-body font-bold text-primary">
      <svg viewBox="0 0 24 24" className="size-[1em] shrink-0" aria-hidden="true" fill="currentColor">
        <path d="M10 3a1 1 0 0 0-1 1v5H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h5v5a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-5h5a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1h-5V4a1 1 0 0 0-1-1h-4Z" />
      </svg>
      {text}
    </span>
  )
}

function ModeBadge({ label, accent = false }: { label: string; accent?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={
        'flex size-[2.8rem] shrink-0 items-center justify-center rounded-full text-body font-bold ' +
        (accent ? 'bg-surface/20 text-surface' : 'bg-primary-soft text-primary')
      }
    >
      {label}
    </span>
  )
}

/**
 * 첫 접속 로그인/모드 게이트 (/welcome).
 * 실제 병원 앱(굿닥 등)이 로그인 전 화면에서 "카카오로 시작하기"만 보여 주는 문제를 개선해,
 * 로그인 전부터 가장 크고 분명한 [어르신·쉬운 모드로 시작하기] 진입점을 제공한다.
 */
export function WelcomePage() {
  const navigate = useNavigate()

  return (
    <ScreenLayout
      eyebrow={<BrandEyebrow text="쉬운예약" />}
      question="병원 예약, 어떻게 시작할까요?"
      help="글씨가 작고 복잡하다면 아래 '어르신·쉬운 모드'로 바로 시작하실 수 있어요."
      note={
        <p className="rounded-button bg-surface-subtle px-4 py-3 text-body text-ink-muted">
          연습용 앱이에요. 실제 로그인이나 개인정보 입력은 없어요.
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <section
          aria-labelledby="easy-entry-title"
          className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
        >
          <div className="h-1.5 bg-primary" aria-hidden="true" />
          <div className="p-5">
            <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-0.5 text-body font-bold text-primary">
              어르신 추천
            </span>
            <p id="easy-entry-title" className="mt-2.5 mb-4 text-button font-bold text-ink">
              글씨가 작고 어렵나요? 한 번에 하나씩 쉽게 도와드려요.
            </p>
            <BigButton
              description="큰 글씨 · 한 화면에 질문 하나"
              onClick={() => navigate('/mode-confirm?from=welcome')}
            >
              어르신·쉬운 모드로 시작하기
            </BigButton>
          </div>
        </section>

        <section aria-labelledby="standard-entry-title" className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
            <p id="standard-entry-title" className="text-body font-semibold text-ink-muted">
              또는 일반 병원 앱 체험
            </p>
            <span className="h-px flex-1 bg-border" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => navigate('/onboarding/age')}
            className={
              'flex min-h-button w-full flex-col items-center justify-center rounded-button ' +
              'bg-kakao px-5 py-3.5 text-center text-button font-bold text-kakao-ink shadow-card ' +
              'transition-transform duration-100 active:scale-[0.99] active:bg-kakao-pressed'
            }
          >
            <span className="flex items-center justify-center gap-2">
              <svg viewBox="0 0 24 24" className="size-[1.15em] shrink-0" aria-hidden="true" fill="currentColor">
                <path d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.85 5.31 4.63 6.72l-1.18 4.34a.5.5 0 0 0 .75.56l5.06-3.36c.24.02.49.04.74.04 5.52 0 10-3.58 10-8s-4.48-8-10-8Z" />
              </svg>
              <span>카카오로 시작하기</span>
            </span>
            <span className="mt-0.5 text-body font-normal text-kakao-ink">연습용 체험 (실제 로그인 없음)</span>
          </button>
        </section>
      </div>
    </ScreenLayout>
  )
}

/**
 * 로그인 직후 최초 1회 연령·편의 확인 (/onboarding/age).
 * 로그인하자마자 복잡한 홈 화면을 띄우는 대신, 키보드 입력 없이 큰 버튼으로
 * 연세를 확인해 65세 이상이면 쉬운 모드를 자동으로 추천한다.
 */
export function AgeOnboardingPage() {
  const navigate = useNavigate()
  const goBack = useGoBack('/welcome')
  const { setAppMode } = useSettings()
  const seniorCutoffYear = now().getFullYear() - 65

  const chooseStandard = () => {
    setAppMode('standard')
    navigate('/standard')
  }

  return (
    <ScreenLayout
      eyebrow={<BrandEyebrow text="맞춤 화면 설정" />}
      question="편하신 화면으로 보여드릴게요. 연세가 어떻게 되세요?"
      help="65세 이상 어르신께는 글씨가 크고 쉬운 화면을 추천해 드려요."
      note={
        <p className="rounded-button bg-surface-subtle px-4 py-3 text-body text-ink-muted">
          고르신 화면은 저장되어 다음부터는 바로 열려요. 언제든 바꿀 수 있어요.
        </p>
      }
      onBack={goBack}
    >
      <ButtonStack label="연령 선택">
        <BigButton
          leading={<ModeBadge label="65+" accent />}
          description={`${seniorCutoffYear}년생 이전 · 큰 글씨 쉬운 화면 추천`}
          onClick={() => navigate('/mode-confirm?from=age')}
        >
          65세 이상이에요
        </BigButton>
        <BigButton
          variant="secondary"
          leading={<ModeBadge label="일반" />}
          description={`${seniorCutoffYear + 1}년생 이후 · 일반 병원 앱 화면`}
          onClick={chooseStandard}
        >
          65세 미만이에요
        </BigButton>
        <BigButton
          variant="secondary"
          leading={<ModeBadge label="쉬움" />}
          description="나이를 고르지 않고 바로 쉬운 화면으로 가요"
          onClick={() => navigate('/mode-confirm?from=skip')}
        >
          나이는 말하지 않고 쉬운 모드로 볼게요
        </BigButton>
      </ButtonStack>
    </ScreenLayout>
  )
}

const EASY_BENEFITS = [
  '한 화면에 질문 하나씩, 큰 글씨와 큰 버튼',
  '병원과 시간을 문장으로 다시 읽어 드려요',
  '뒤로 가도 고른 내용이 사라지지 않아요',
] as const

/**
 * 쉬운 모드 자동 추천 및 큰 글씨 제안 (/mode-confirm).
 * 65세 이상 선택 시 기본 글씨 크기를 '크게(23px)'로 제안하고,
 * 사용자가 직접 확인한 뒤 쉬운예약 흐름으로 진입한다.
 */
export function ModeConfirmPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const from = params.get('from') ?? 'age'
  const goBack = useGoBack(from === 'welcome' ? '/welcome' : '/onboarding/age')
  const { enterEasyMode, setAppMode } = useSettings()

  const startEasyLarge = () => {
    enterEasyMode({ fontScale: 'large' })
    navigate('/', { replace: true })
  }

  const startEasyNormal = () => {
    enterEasyMode({ fontScale: 'normal' })
    navigate('/', { replace: true })
  }

  const startStandard = () => {
    setAppMode('standard')
    navigate('/standard', { replace: true })
  }

  const help =
    from === 'age'
      ? "65세 이상 어르신께 추천하는 화면이에요. 글씨도 '크게'로 먼저 맞춰 드릴게요."
      : "복잡한 메뉴 없이 병원과 시간만 크게 보고 고르실 수 있어요. 글씨도 '크게'로 먼저 맞춰 드릴게요."

  return (
    <ScreenLayout
      eyebrow={<BrandEyebrow text="쉬운 모드 안내" />}
      question="큰 글씨로 한 번에 하나씩 묻는 '쉬운 모드'로 열어드릴까요?"
      help={help}
      voice={<VoiceYesNo onYes={startEasyLarge} onNo={startStandard} />}
      onBack={goBack}
    >
      <ul className="mb-6 flex flex-col gap-3 rounded-card border border-border bg-surface p-5 text-body text-ink shadow-card">
        {EASY_BENEFITS.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <svg
              viewBox="0 0 24 24"
              className="mt-1 size-[1.15em] shrink-0 text-primary"
              aria-hidden="true"
              fill="currentColor"
            >
              <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.3 7.7-5 5a1 1 0 0 1-1.4 0l-2.2-2.2a1 1 0 1 1 1.4-1.4l1.5 1.5 4.3-4.3a1 1 0 0 1 1.4 1.4Z" />
            </svg>
            <span className="font-medium">{item}</span>
          </li>
        ))}
      </ul>

      <ButtonStack label="화면 모드 확인">
        <BigButton
          description="글씨 크기 '크게'로 시작해요 (언제든 바꿀 수 있어요)"
          onClick={startEasyLarge}
        >
          네, 쉬운 모드로 시작할게요
        </BigButton>
        <BigButton variant="secondary" onClick={startEasyNormal}>
          보통 글씨로 쉬운 모드 시작할게요
        </BigButton>
        <BigButton variant="secondary" onClick={startStandard}>
          아니요, 일반 화면으로 볼게요
        </BigButton>
      </ButtonStack>
    </ScreenLayout>
  )
}
