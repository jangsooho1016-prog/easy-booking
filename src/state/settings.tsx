import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { speak, speechSupported, stopSpeaking } from '../lib/speech'
import { load, save } from '../lib/storage'

/** 글씨 크기 3단계 (FR-31). 값은 <html data-font-scale>에 그대로 들어간다 */
export const FONT_SCALES = [
  { value: 'normal', label: '보통' },
  { value: 'large', label: '크게' },
  { value: 'xlarge', label: '아주 크게' },
] as const
export type FontScale = (typeof FONT_SCALES)[number]['value']

/**
 * 화면 모드:
 * - unset: 첫 방문(로그인 전 화면에서 쉬운 모드 / 일반 화면 선택)
 * - easy: 어르신 쉬운 모드 (한 화면 한 질문, 큰 글씨)
 * - standard: 일반 병원 앱 비교 화면 (상단에 쉬운 모드 전환 버튼 고정)
 */
export const APP_MODES = ['unset', 'easy', 'standard'] as const
export type AppMode = (typeof APP_MODES)[number]

type Settings = { fontScale: FontScale; tts: boolean; appMode: AppMode }

const SETTINGS_KEY = 'settings'
const DEFAULTS: Settings = { fontScale: 'normal', tts: false, appMode: 'unset' }

function hasExistingUsage(): boolean {
  const draft = load<{ started?: boolean } | null>('draft', null)
  if (draft && typeof draft === 'object' && draft.started === true) return true
  const bookings = load<unknown>('bookings', null)
  return Array.isArray(bookings) && bookings.length > 0
}

export function loadSettings(): Settings {
  const raw = load<Partial<Settings> | null>(SETTINGS_KEY, null)
  const fontScale = FONT_SCALES.some((s) => s.value === raw?.fontScale) ? raw!.fontScale! : DEFAULTS.fontScale
  const tts = raw?.tts === true && speechSupported()
  const appMode: AppMode = APP_MODES.includes(raw?.appMode as AppMode)
    ? (raw!.appMode as AppMode)
    : raw !== null || hasExistingUsage()
      ? 'easy'
      : DEFAULTS.appMode
  return { fontScale, tts, appMode }
}

/**
 * 시험용 화면 모드 바꾸기: ?mode=welcome | easy | standard | reset
 * main.tsx에서 첫 렌더링 전에 실행한다.
 */
export function initModeOverride(search: string = window.location.search) {
  const param = new URLSearchParams(search).get('mode')
  if (!param) return
  let nextMode: AppMode | null = null
  if (param === 'welcome' || param === 'reset') nextMode = 'unset'
  else if (param === 'easy' || param === 'standard') nextMode = param
  if (!nextMode) return

  const current = loadSettings()
  save(SETTINGS_KEY, { ...current, appMode: nextMode })
}

/** 첫 화면을 그리기 전에 글씨 크기를 맞춰 깜빡임을 없앤다 (main.tsx에서 호출) */
export function applyFontScale(scale: FontScale) {
  document.documentElement.dataset.fontScale = scale
}

type SettingsContextValue = Settings & {
  setFontScale: (scale: FontScale) => void
  setTts: (on: boolean) => void
  setAppMode: (mode: AppMode) => void
  /** 쉬운 모드로 전환하면서 필요하면 추천 글씨 크기(크게)도 함께 적용한다 */
  enterEasyMode: (options?: { fontScale?: FontScale }) => void
  /** 소리로 듣기가 켜져 있을 때만 읽는다 */
  say: (text: string) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings)

  useEffect(() => {
    applyFontScale(settings.fontScale)
    save(SETTINGS_KEY, settings)
  }, [settings])

  const setFontScale = useCallback((fontScale: FontScale) => setSettings((s) => ({ ...s, fontScale })), [])
  const setTts = useCallback((tts: boolean) => {
    if (!tts) stopSpeaking()
    setSettings((s) => ({ ...s, tts }))
  }, [])
  const setAppMode = useCallback((appMode: AppMode) => {
    setSettings((s) => {
      const next = { ...s, appMode }
      save(SETTINGS_KEY, next)
      return next
    })
  }, [])
  const enterEasyMode = useCallback((options?: { fontScale?: FontScale }) => {
    setSettings((s) => {
      const fontScale = options?.fontScale ?? s.fontScale
      const next: Settings = { ...s, appMode: 'easy', fontScale }
      applyFontScale(fontScale)
      save(SETTINGS_KEY, next)
      return next
    })
  }, [])
  const say = useCallback((text: string) => settings.tts && speak(text), [settings.tts])

  const value = useMemo(
    () => ({ ...settings, setFontScale, setTts, setAppMode, enterEasyMode, say }),
    [settings, setFontScale, setTts, setAppMode, enterEasyMode, say],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings는 SettingsProvider 안에서만 쓸 수 있어요')
  return ctx
}
