import { beforeEach, describe, expect, it } from 'vitest'
import { initModeOverride, loadSettings } from '../settings'

// Minimal localStorage polyfill for Node test environment
function createMemoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
    removeItem: (k: string) => {
      map.delete(k)
    },
    clear: () => map.clear(),
  }
}

describe('settings & appMode migration', () => {
  beforeEach(() => {
    const store = createMemoryStorage()
    Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true })
  })

  it('defaults brand-new users to unset appMode so /welcome is shown', () => {
    expect(loadSettings()).toEqual({ fontScale: 'normal', tts: false, appMode: 'unset' })
  })

  it('migrates pre-v1.1 users with saved settings or drafts directly into easy mode', () => {
    localStorage.setItem('easy-booking:settings', JSON.stringify({ fontScale: 'large', tts: false }))
    expect(loadSettings()).toEqual({ fontScale: 'large', tts: false, appMode: 'easy' })

    localStorage.clear()
    localStorage.setItem('easy-booking:draft', JSON.stringify({ started: true }))
    expect(loadSettings().appMode).toBe('easy')
  })

  it('applies ?mode= URL overrides cleanly', () => {
    initModeOverride('?mode=standard')
    expect(loadSettings().appMode).toBe('standard')

    initModeOverride('?mode=easy')
    expect(loadSettings().appMode).toBe('easy')

    initModeOverride('?mode=welcome')
    expect(loadSettings().appMode).toBe('unset')
  })
})
