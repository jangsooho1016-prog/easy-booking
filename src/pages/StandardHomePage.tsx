import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { BigButton } from '../components/BigButton'
import { ButtonStack } from '../components/ButtonStack'
import { upcomingBookings, useBooking } from '../state/booking'
import { useSettings } from '../state/settings'

const PROMO_CARDS = [
  { id: 'flu', title: '독감 백신', mark: '주사' },
  { id: 'hpv', title: 'HPV 백신', mark: '방패' },
  { id: 'shingles', title: '대상포진', mark: '면역' },
  { id: 'hair', title: '탈모', mark: '두피' },
] as const

const DEPARTMENTS = [
  { id: 'all', label: '전체', bg: 'bg-std-blue-card', symbol: '⊞' },
  { id: 'ped', label: '소아청소년과', bg: 'bg-std-card', symbol: '아기' },
  { id: 'ent', label: '이비인후과', bg: 'bg-std-card', symbol: '귀' },
  { id: 'internal', label: '내과', bg: 'bg-std-card', symbol: '위' },
  { id: 'oriental', label: '한의과', bg: 'bg-std-card', symbol: '한방' },
  { id: 'obgyn', label: '산부인과', bg: 'bg-std-card', symbol: '모성' },
  { id: 'family', label: '가정의학과', bg: 'bg-std-card', symbol: '청진' },
  { id: 'derm', label: '피부과', bg: 'bg-std-card', symbol: '피부' },
  { id: 'psych', label: '정신의학과', bg: 'bg-std-card', symbol: '마음' },
  { id: 'uro', label: '비뇨기과', bg: 'bg-std-card', symbol: '신장' },
] as const

/**
 * 일반 병원 예약 앱 비교 체험 화면 (/standard).
 * 실제 병원 앱(굿닥 등) 로그인 직후 나타나는 고밀도 홈(검색창, 이벤트 카드, 배너, 10개 진료과,
 * 하단 4탭)을 가상 데이터로 재현하고, 화면 최상단에 [큰 글씨 쉬운 모드] 전환 배너를 상시 고정한다.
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
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-surface">
      {/* 최상단 고정 쉬운 모드 탈출구: 고령층 접근성 대비(7:1+)와 큰 터치 영역 유지 */}
      <aside
        aria-label="쉬운 모드 전환 안내"
        className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 bg-primary px-4 py-3 text-surface shadow-sm"
      >
        <div className="min-w-0">
          <p className="text-body font-bold leading-snug text-surface">글씨가 작고 어렵나요?</p>
          <p className="text-body leading-snug text-surface">큰 글씨로 한 번에 하나씩 예약해 보세요.</p>
        </div>
        <button
          type="button"
          onClick={switchToEasy}
          className={
            'min-h-button w-full rounded-button bg-surface px-4 py-2 text-button font-bold text-primary ' +
            'active:bg-canvas sm:w-auto'
          }
        >
          큰 글씨 쉬운 모드로 바꾸기
        </button>
      </aside>

      {/* 일반 병원 앱 고밀도 비교 영역 (가상 데이터) */}
      <div className="standard-demo flex flex-1 flex-col bg-surface text-ink">
        {/* 상단 위치·관심·알림 바 */}
        <header className="flex items-center justify-between px-4 pt-3 pb-2">
          <button
            type="button"
            onClick={(e) => openBridge('내 주변 위치 설정', e.currentTarget)}
            className="flex items-center gap-1.5 text-[16px] font-bold text-ink"
          >
            <span aria-hidden="true">◎</span>
            <span>내 주변</span>
            <span aria-hidden="true" className="text-std-muted">
              ▾
            </span>
          </button>
          <div className="flex items-center gap-3 text-ink">
            <button
              type="button"
              aria-label="관심 병원"
              onClick={(e) => openBridge('관심 병원', e.currentTarget)}
              className="p-1.5 text-[18px]"
            >
              ♡
            </button>
            <button
              type="button"
              aria-label="알림"
              onClick={(e) => openBridge('알림', e.currentTarget)}
              className="p-1.5 text-[18px]"
            >
              🔔
            </button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-3 px-4 pb-6">
          {/* 검색창 */}
          <button
            type="button"
            onClick={(e) => openBridge('병원 검색', e.currentTarget)}
            className="flex w-full items-center gap-2 rounded-full bg-std-card px-4 py-2.5 text-left text-[14px] text-std-muted"
          >
            <span aria-hidden="true">🔍</span>
            <span>가까운 병원을 찾아보세요</span>
          </button>

          {/* 5개 인기 진료·백신 카드 그리드 */}
          <section aria-label="인기 진료 항목" className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={(e) => openBridge('비만 진료', e.currentTarget)}
              className="relative row-span-2 flex flex-col justify-between rounded-xl bg-std-blue-card p-3 text-left"
            >
              <div>
                <span className="inline-block rounded-full bg-std-badge px-2 py-0.5 text-[11px] font-semibold text-surface">
                  신규 추가
                </span>
                <p className="mt-1.5 text-[15px] font-bold text-ink">비만 진료</p>
              </div>
              <span
                aria-hidden="true"
                className="ml-auto inline-flex size-10 items-center justify-center rounded-full bg-std-accent text-[16px] text-surface"
              >
                💉
              </span>
            </button>

            {PROMO_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={(e) => openBridge(card.title, e.currentTarget)}
                className="flex min-h-[70px] flex-col justify-between rounded-xl bg-std-card p-2.5 text-left"
              >
                <span className="text-[13px] font-bold text-ink">{card.title}</span>
                <span className="self-end text-[11px] text-std-muted">{card.mark}</span>
              </button>
            ))}
          </section>

          {/* 약국 찾기 줄 */}
          <button
            type="button"
            onClick={(e) => openBridge('약국 찾기', e.currentTarget)}
            className="flex w-full items-center justify-between rounded-xl border border-std-border px-3 py-2.5 text-left"
          >
            <span className="flex items-center gap-2">
              <span aria-hidden="true">🏪</span>
              <span className="text-[14px] font-bold text-ink">약국 찾기</span>
              <span className="text-[12px] text-std-muted">의약품 가격을 한눈에</span>
            </span>
            <span aria-hidden="true" className="text-std-muted">
              ›
            </span>
          </button>

          {/* 프로모션 배너 */}
          <button
            type="button"
            onClick={(e) => openBridge('소아과 비대면진료 배너', e.currentTarget)}
            className="relative flex w-full items-center justify-between rounded-xl bg-std-banner px-4 py-4 text-left text-surface"
          >
            <div>
              <p className="text-[12px] opacity-90">밤마다 기침하는 아이</p>
              <p className="mt-0.5 text-[15px] font-bold">지금 소아과 비대면진료 받기</p>
            </div>
            <span className="rounded-full bg-ink/40 px-2 py-0.5 text-[11px]">3 / 7</span>
          </button>

          {/* 미리접수·예약 / 비대면진료 세그먼트 탭 */}
          <div className="grid grid-cols-2 rounded-xl bg-std-card p-1" role="tablist" aria-label="진료 방식">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reserve'}
              onClick={() => setActiveTab('reserve')}
              className={
                'rounded-lg py-2 text-[13px] font-bold ' +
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
                'relative rounded-lg py-2 text-[13px] font-bold ' +
                (activeTab === 'tele' ? 'bg-surface text-ink shadow-xs' : 'text-std-muted')
              }
            >
              비대면진료
              <span
                aria-hidden="true"
                className="ml-1 inline-block size-1.5 rounded-full bg-std-dot align-super"
              />
            </button>
          </div>

          {/* 10개 진료과 아이콘 그리드 */}
          <section aria-label="진료과 선택" className="grid grid-cols-5 gap-y-3 gap-x-1 pt-1">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={(e) => openBridge(`${dept.label} 예약`, e.currentTarget)}
                className="flex flex-col items-center gap-1 text-center"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-10 items-center justify-center rounded-xl ${dept.bg} text-[12px] font-semibold text-ink`}
                >
                  {dept.symbol}
                </span>
                <span className="text-[11px] font-medium text-ink">{dept.label}</span>
              </button>
            ))}
          </section>

          <p className="mt-2 rounded-lg bg-std-card px-3 py-2 text-center text-[12px] text-std-muted">
            일반 병원 앱 비교용 예시 화면이에요. 실제 검색·결제는 제공되지 않습니다.
          </p>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={goWelcome}
              className="text-[13px] font-semibold text-primary underline underline-offset-4"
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
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex flex-col items-center text-[11px] font-bold text-ink">
            <span aria-hidden="true" className="text-[16px]">
              ⌂
            </span>
            <span>홈</span>
          </button>
          <button
            type="button"
            onClick={(e) => openBridge('건강관리', e.currentTarget)}
            className="flex flex-col items-center text-[11px] text-std-muted"
          >
            <span aria-hidden="true" className="text-[16px]">
              ♡
            </span>
            <span>건강관리</span>
          </button>
          <button
            type="button"
            onClick={(e) => (myCount > 0 ? navigate('/my') : openBridge('내 진료', e.currentTarget))}
            className="flex flex-col items-center text-[11px] text-std-muted"
          >
            <span aria-hidden="true" className="text-[16px]">
              📋
            </span>
            <span>내 진료{myCount > 0 ? ` (${myCount})` : ''}</span>
          </button>
          <button
            type="button"
            onClick={(e) => openBridge('더보기', e.currentTarget)}
            className="flex flex-col items-center text-[11px] text-std-muted"
          >
            <span aria-hidden="true" className="text-[16px]">
              ⊞
            </span>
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
          className="fixed inset-0 z-30 flex items-end justify-center bg-ink/60 p-4 sm:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeBridge()
          }}
        >
          <div className="w-full max-w-[440px] rounded-button bg-surface p-5 shadow-lg">
            <h2
              id="bridge-dialog-title"
              ref={dialogTitleRef}
              tabIndex={-1}
              className="text-question font-bold text-ink focus:outline-none"
            >
              복잡한 화면이 어려우신가요?
            </h2>
            <p className="mt-2 text-body text-ink-muted">
              방금 누르신 &lsquo;{bridgeFeature}&rsquo; 화면은 일반 병원 앱의 예시예요. 작은 아이콘이나 검색 없이,
              한 번에 하나씩 묻는 &lsquo;쉬운 모드&rsquo;로 3분 안에 예약해 보세요.
            </p>
            <div className="mt-5">
              <ButtonStack label="쉬운 모드 전환 안내" instant>
                <BigButton onClick={switchToEasy}>큰 글씨 쉬운 모드로 예약하기</BigButton>
                <BigButton variant="secondary" onClick={closeBridge}>
                  일반 화면 계속 둘러보기
                </BigButton>
              </ButtonStack>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
