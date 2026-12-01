import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { BigButton } from '../components/BigButton'
import { ButtonStack } from '../components/ButtonStack'
import { upcomingBookings, useBooking } from '../state/booking'
import { useSettings } from '../state/settings'

function Svg({ children, className = 'size-5' }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const PROMO_CARDS = [
  {
    id: 'flu',
    title: '독감 백신',
    icon: (
      <Svg className="size-5 text-std-muted">
        <path d="m18 2 4 4" />
        <path d="m17 7 3-3" />
        <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" />
        <path d="m9 11 4 4" />
        <path d="m5 19-3 3" />
      </Svg>
    ),
  },
  {
    id: 'hpv',
    title: 'HPV 백신',
    icon: (
      <Svg className="size-5 text-std-muted">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </Svg>
    ),
  },
  {
    id: 'shingles',
    title: '대상포진',
    icon: (
      <Svg className="size-5 text-std-muted">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3" />
        <path d="M12 19v3" />
        <path d="m4.9 4.9 2.1 2.1" />
        <path d="m17 17 2.1 2.1" />
        <path d="M2 12h3" />
        <path d="M19 12h3" />
        <path d="m4.9 19.1 2.1-2.1" />
        <path d="m17 7 2.1-2.1" />
      </Svg>
    ),
  },
  {
    id: 'hair',
    title: '탈모',
    icon: (
      <Svg className="size-5 text-std-muted">
        <circle cx="12" cy="11" r="6" />
        <path d="M9 5.5c1-1.5 2-2 3-2s2 .5 3 2" />
        <path d="M8 20c1.2-1.2 2.5-1.8 4-1.8s2.8.6 4 1.8" />
      </Svg>
    ),
  },
] as const

const DEPARTMENTS = [
  {
    id: 'all',
    label: '전체',
    accent: true,
    icon: (
      <Svg className="size-5 text-std-accent">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </Svg>
    ),
  },
  {
    id: 'ped',
    label: '소아청소년과',
    icon: (
      <Svg className="size-5 text-ink">
        <circle cx="12" cy="12" r="8" />
        <circle cx="9.5" cy="10.5" r="0.8" fill="currentColor" />
        <circle cx="14.5" cy="10.5" r="0.8" fill="currentColor" />
        <path d="M9.5 14.5c.8 1 1.6 1.5 2.5 1.5s1.7-.5 2.5-1.5" />
      </Svg>
    ),
  },
  {
    id: 'ent',
    label: '이비인후과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="M6 10a6 6 0 1 1 12 0c0 3.5-2 5-3 6.5S13.5 20 11 20a3 3 0 0 1-3-3" />
        <path d="M10 10a2.5 2.5 0 0 1 5 0c0 1.5-1 2.2-1.8 3" />
      </Svg>
    ),
  },
  {
    id: 'internal',
    label: '내과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </Svg>
    ),
  },
  {
    id: 'oriental',
    label: '한의과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6" />
      </Svg>
    ),
  },
  {
    id: 'obgyn',
    label: '산부인과',
    icon: (
      <Svg className="size-5 text-ink">
        <circle cx="12" cy="8" r="4" />
        <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      </Svg>
    ),
  },
  {
    id: 'family',
    label: '가정의학과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
        <circle cx="20" cy="10" r="2" />
      </Svg>
    ),
  },
  {
    id: 'derm',
    label: '피부과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="m12 3 1.9 4.6L19 9.5l-4.6 1.9L12 16l-1.9-4.6L5 9.5l4.6-1.9L12 3Z" />
      </Svg>
    ),
  },
  {
    id: 'psych',
    label: '정신의학과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="M9.5 2A4.5 4.5 0 0 0 5 6.5c0 1.4.6 2.6 1.6 3.4A4 4 0 0 0 8 17.5V21h8v-3.5a4 4 0 0 0 1.4-7.6A4.5 4.5 0 0 0 14.5 2c-1 0-1.9.3-2.5.9-.6-.6-1.5-.9-2.5-.9Z" />
      </Svg>
    ),
  },
  {
    id: 'uro',
    label: '비뇨기과',
    icon: (
      <Svg className="size-5 text-ink">
        <path d="M12 2.7 5.6 9.1a9 9 0 1 0 12.8 0L12 2.7Z" />
      </Svg>
    ),
  },
] as const

/**
 * 일반 병원 예약 앱 비교 체험 화면 (/standard).
 * 실제 최신 병원 앱(굿닥 등) 로그인 직후 나타나는 고밀도 홈을 깔끔한 벡터 아이콘과
 * 가상 데이터로 재현하고, 화면 최상단에 [큰 글씨 쉬운 모드로 바꾸기] 배너를 상시 고정한다.
 */
export function StandardHomePage() {
  const navigate = useNavigate()
  const { fontScale, enterEasyMode, setAppMode } = useSettings()
  const { bookings } = useBooking()
  const [activeTab, setActiveTab] = useState<'reserve' | 'tele'>('reserve')
  const [bridgeFeature, setBridgeFeature] = useState<string | null>(null)
  const dialogTitleRef = useRef<HTMLHeadingElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const myCount = upcomingBookings(bookings).length

  useEffect(() => {
    document.title = '일반 병원 앱 화면 (비교 체험) - 쉬운예약'
  }, [])

  useEffect(() => {
    if (!bridgeFeature) return
    dialogTitleRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBridgeFeature(null)
        lastTriggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bridgeFeature])

  const openBridge = (feature: string, trigger?: HTMLElement | null) => {
    lastTriggerRef.current = trigger ?? null
    setBridgeFeature(feature)
  }

  const closeBridge = () => {
    setBridgeFeature(null)
    lastTriggerRef.current?.focus()
  }

  const switchToEasy = () => {
    enterEasyMode({ fontScale: fontScale === 'normal' ? 'large' : fontScale })
    navigate('/', { replace: true })
  }

  const goWelcome = () => {
    setAppMode('unset')
    navigate('/welcome')
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-surface shadow-shell">
      {/* 최상단 고정 쉬운 모드 탈출구: 고령층 접근성 대비(8.4:1)와 큰 터치 영역 유지 */}
      <aside
        aria-label="쉬운 모드 전환 안내"
        className="sticky top-0 z-20 flex flex-col gap-2.5 bg-primary px-gutter pt-[max(0.75rem,env(safe-area-inset-top))] pb-3.5 text-surface shadow-primary"
      >
        <div className="min-w-0">
          <p className="text-body font-bold leading-snug text-surface">글씨가 작고 어렵나요?</p>
          <p className="text-body leading-snug text-surface">큰 글씨로 한 번에 하나씩 예약해 보세요.</p>
        </div>
        <button
          type="button"
          onClick={switchToEasy}
          className={
            'flex min-h-button w-full items-center justify-center gap-2 rounded-button bg-surface px-4 py-2.5 ' +
            'text-button font-bold text-primary shadow-card transition-transform duration-100 ' +
            'active:scale-[0.99] active:bg-primary-soft'
          }
        >
          <span>큰 글씨 쉬운 모드로 바꾸기</span>
          <Svg className="size-[1.1em] shrink-0">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </Svg>
        </button>
      </aside>

      {/* 일반 병원 앱 고밀도 비교 영역 (가상 데이터) */}
      <div className="standard-demo flex flex-1 flex-col bg-surface text-ink">
        {/* 상단 위치·관심·알림 바 */}
        <header className="flex items-center justify-between px-4 pt-3.5 pb-2">
          <button
            type="button"
            onClick={(e) => openBridge('내 주변 위치 설정', e.currentTarget)}
            className="flex items-center gap-1.5 text-[1.15em] font-bold text-ink"
          >
            <Svg className="size-4 text-ink">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3" />
              <path d="M12 19v3" />
              <path d="M2 12h3" />
              <path d="M19 12h3" />
              <circle cx="12" cy="12" r="7" />
            </Svg>
            <span>내 주변</span>
            <Svg className="size-4 text-std-muted">
              <path d="m6 9 6 6 6-6" />
            </Svg>
          </button>
          <div className="flex items-center gap-2 text-ink">
            <button
              type="button"
              aria-label="관심 병원"
              onClick={(e) => openBridge('관심 병원', e.currentTarget)}
              className="rounded-full p-2 active:bg-std-card"
            >
              <Svg className="size-5">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </Svg>
            </button>
            <button
              type="button"
              aria-label="알림"
              onClick={(e) => openBridge('알림', e.currentTarget)}
              className="rounded-full p-2 active:bg-std-card"
            >
              <Svg className="size-5">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </Svg>
            </button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-[0.95em] px-[1.1em] pb-[1.6em]">
          {/* 검색창 */}
          <button
            type="button"
            onClick={(e) => openBridge('병원 검색', e.currentTarget)}
            className="flex w-full items-center gap-[0.65em] rounded-full bg-std-card px-[1.1em] py-[0.8em] text-left text-[1em] text-std-muted"
          >
            <Svg className="size-[1.15em] shrink-0 text-std-muted">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </Svg>
            <span>가까운 병원을 찾아보세요</span>
          </button>

          {/* 5개 인기 진료·백신 카드 그리드 */}
          <section aria-label="인기 진료 항목" className="grid grid-cols-3 gap-[0.55em]">
            <button
              type="button"
              onClick={(e) => openBridge('비만 진료', e.currentTarget)}
              className="relative row-span-2 flex flex-col justify-between rounded-[1.1em] bg-std-blue-card p-[0.85em] text-left"
            >
              <div>
                <span className="inline-block rounded-full bg-std-badge px-[0.55em] py-[0.18em] text-[0.76em] font-semibold whitespace-nowrap text-surface">
                  신규 추가
                </span>
                <p className="mt-[0.5em] text-[1.05em] font-bold text-ink">비만 진료</p>
              </div>
              <span
                aria-hidden="true"
                className="ml-auto inline-flex size-[2.7em] items-center justify-center rounded-full bg-std-accent text-surface shadow-xs"
              >
                <Svg className="size-[1.3em]">
                  <path d="m18 2 4 4" />
                  <path d="m17 7 3-3" />
                  <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" />
                  <path d="m5 19-3 3" />
                </Svg>
              </span>
            </button>

            {PROMO_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={(e) => openBridge(card.title, e.currentTarget)}
                className="flex min-h-[5em] flex-col justify-between rounded-[1.1em] bg-std-card p-[0.75em] text-left active:bg-std-border/60"
              >
                <span className="text-[0.94em] font-bold text-ink">{card.title}</span>
                <span className="self-end">{card.icon}</span>
              </button>
            ))}
          </section>

          {/* 약국 찾기 줄 */}
          <button
            type="button"
            onClick={(e) => openBridge('약국 찾기', e.currentTarget)}
            className="flex w-full items-center justify-between rounded-[1.1em] border border-std-border px-[0.95em] py-[0.8em] text-left active:bg-std-card"
          >
            <span className="flex items-center gap-[0.65em]">
              <span className="inline-flex size-[2em] shrink-0 items-center justify-center rounded-[0.55em] bg-std-blue-card text-std-accent">
                <Svg className="size-[1.1em]">
                  <path d="M3 9h18v11H3z" />
                  <path d="M2 9 4 4h16l2 5" />
                  <path d="M12 12v5" />
                  <path d="M9.5 14.5h5" />
                </Svg>
              </span>
              <span className="text-[1em] font-bold whitespace-nowrap text-ink">약국 찾기</span>
              <span className="text-[0.85em] text-std-muted">의약품 가격을 한눈에</span>
            </span>
            <Svg className="size-[1.1em] shrink-0 text-std-muted">
              <path d="m9 18 6-6-6-6" />
            </Svg>
          </button>

          {/* 프로모션 배너 */}
          <button
            type="button"
            onClick={(e) => openBridge('소아과 비대면진료 배너', e.currentTarget)}
            className="relative flex w-full items-center justify-between overflow-hidden rounded-[1.1em] bg-gradient-to-r from-std-banner-start to-std-banner-end px-[1.1em] py-[1.1em] text-left text-surface"
          >
            <div>
              <p className="text-[0.86em] opacity-90">밤마다 기침하는 아이</p>
              <p className="mt-[0.15em] text-[1.06em] font-bold">지금 소아과 비대면진료 받기</p>
            </div>
            <span className="shrink-0 rounded-full bg-ink/35 px-[0.65em] py-[0.2em] text-[0.78em] font-semibold whitespace-nowrap">
              3 / 7
            </span>
          </button>

          {/* 미리접수·예약 / 비대면진료 세그먼트 탭 */}
          <div className="grid grid-cols-2 rounded-[0.85em] bg-std-card p-[0.28em]" role="tablist" aria-label="진료 방식">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reserve'}
              onClick={() => setActiveTab('reserve')}
              className={
                'rounded-[0.65em] py-[0.55em] text-[0.93em] font-bold transition-colors ' +
                (activeTab === 'reserve' ? 'bg-surface text-ink shadow-xs' : 'text-std-muted')
              }
            >
              미리접수 · 예약
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tele'}
              onClick={(e) => {
                setActiveTab('tele')
                openBridge('비대면진료', e.currentTarget)
              }}
              className={
                'relative rounded-[0.65em] py-[0.55em] text-[0.93em] font-bold transition-colors ' +
                (activeTab === 'tele' ? 'bg-surface text-ink shadow-xs' : 'text-std-muted')
              }
            >
              비대면진료
              <span
                aria-hidden="true"
                className="ml-[0.25em] inline-block size-[0.42em] rounded-full bg-std-dot align-super"
              />
            </button>
          </div>

          {/* 10개 진료과 아이콘 그리드 */}
          <section aria-label="진료과 선택" className="grid grid-cols-5 gap-x-[0.2em] gap-y-[0.95em] pt-[0.25em]">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={(e) => openBridge(`${dept.label} 예약`, e.currentTarget)}
                className="flex flex-col items-center gap-[0.4em] text-center"
              >
                <span
                  aria-hidden="true"
                  className={
                    'flex size-[3em] items-center justify-center rounded-[1em] ' +
                    ('accent' in dept && dept.accent ? 'bg-std-blue-card' : 'bg-std-card')
                  }
                >
                  {dept.icon}
                </span>
                <span className="text-[0.76em] tracking-[-0.04em] font-medium whitespace-nowrap text-ink">
                  {dept.label}
                </span>
              </button>
            ))}
          </section>

          <p className="mt-2 rounded-xl bg-std-card px-3 py-2.5 text-center text-[0.86em] text-std-muted">
            일반 병원 앱 비교용 예시 화면이에요. 실제 검색·결제는 제공되지 않습니다.
          </p>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={goWelcome}
              className="text-[0.95em] font-semibold text-primary underline underline-offset-4"
            >
              처음 로그인·모드 선택 화면 다시 보기
            </button>
          </div>
        </main>

        {/* 하단 4탭 바 */}
        <nav
          aria-label="일반 앱 하단 메뉴"
          className="sticky bottom-0 grid grid-cols-4 border-t border-std-border bg-surface py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex flex-col items-center gap-0.5 text-[0.8em] font-bold text-ink"
          >
            <Svg className="size-5">
              <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z" />
            </Svg>
            <span>홈</span>
          </button>
          <button
            type="button"
            onClick={(e) => openBridge('건강관리', e.currentTarget)}
            className="flex flex-col items-center gap-0.5 text-[0.8em] text-std-muted"
          >
            <Svg className="size-5">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </Svg>
            <span>건강관리</span>
          </button>
          <button
            type="button"
            onClick={(e) => (myCount > 0 ? navigate('/my') : openBridge('내 진료', e.currentTarget))}
            className="flex flex-col items-center gap-0.5 text-[0.8em] text-std-muted"
          >
            <Svg className="size-5">
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <line x1="8" y1="9" x2="16" y2="9" />
              <line x1="8" y1="13" x2="16" y2="13" />
              <line x1="8" y1="17" x2="12" y2="17" />
            </Svg>
            <span>내 진료{myCount > 0 ? ` (${myCount})` : ''}</span>
          </button>
          <button
            type="button"
            onClick={(e) => openBridge('더보기', e.currentTarget)}
            className="flex flex-col items-center gap-0.5 text-[0.8em] text-std-muted"
          >
            <Svg className="size-5">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </Svg>
            <span>더보기</span>
          </button>
        </nav>
      </div>

      {/* 일반 화면 항목 터치 시 띄우는 쉬운 모드 안내 시트 (고령층 접근성 기준 적용) */}
      {bridgeFeature && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bridge-dialog-title"
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink/55 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeBridge()
          }}
        >
          <div className="w-full max-w-[440px] overflow-hidden rounded-card bg-surface shadow-shell">
            <div className="h-1.5 bg-primary" aria-hidden="true" />
            <div className="p-6">
              <span className="inline-flex items-center rounded-full bg-primary-soft px-3 py-0.5 text-body font-bold text-primary">
                쉬운 모드 안내
              </span>
              <h2
                id="bridge-dialog-title"
                ref={dialogTitleRef}
                tabIndex={-1}
                className="mt-2 text-question font-bold tracking-[-0.02em] text-ink focus:outline-none"
              >
                복잡한 화면이 어려우신가요?
              </h2>
              <p className="mt-2.5 text-body text-ink-muted">
                방금 누르신 &lsquo;{bridgeFeature}&rsquo; 화면은 일반 병원 앱의 예시예요. 작은 아이콘이나 검색 없이,
                한 번에 하나씩 묻는 &lsquo;쉬운 모드&rsquo;로 3분 안에 예약해 보세요.
              </p>
              <div className="mt-6">
                <ButtonStack label="쉬운 모드 전환 안내" instant>
                  <BigButton onClick={switchToEasy}>큰 글씨 쉬운 모드로 예약하기</BigButton>
                  <BigButton variant="secondary" onClick={closeBridge}>
                    일반 화면 계속 둘러보기
                  </BigButton>
                </ButtonStack>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
