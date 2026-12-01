import { describe, expect, it } from 'vitest'
import {
  arriveByDate,
  BOOKING_CUTOFF_MIN,
  candidateSlots,
  dayInfo,
  formatArriveBy,
  isValidSlot,
  parseSlot,
} from '../time'

describe('time booking cutoff and 10-minute buffer', () => {
  it('keeps 17:30 open at 17:19 with future arrive-by time (17:20)', () => {
    const at = new Date(2026, 10, 11, 17, 19, 0)
    const day = dayInfo(at)
    expect(day.isTomorrow).toBe(false)
    expect(day.word).toBe('오늘')

    const slots = candidateSlots(at)
    expect(slots).toEqual(['2026-11-11T17:30'])
    expect(formatArriveBy(slots[0])).toBe('오후 5시 20분')
    expect(arriveByDate(slots[0]).getTime()).toBeGreaterThan(at.getTime())
  })

  it('switches to tomorrow right at 17:20 (BOOKING_CUTOFF_MIN) with zero empty-slot gap', () => {
    expect(BOOKING_CUTOFF_MIN).toBe(17 * 60 + 20)
    const at = new Date(2026, 10, 11, 17, 20, 0)
    const day = dayInfo(at)
    expect(day.isTomorrow).toBe(true)
    expect(day.word).toBe('내일')
    expect(day.key).toBe('2026-11-12')

    const slots = candidateSlots(at)
    expect(slots[0]).toBe('2026-11-12T09:00')
    expect(slots[slots.length - 1]).toBe('2026-11-12T17:30')
  })

  it('hides slots within 10 minutes so arrive-by time is never in the past', () => {
    const at1349 = new Date(2026, 10, 11, 13, 49, 0)
    expect(candidateSlots(at1349)[0]).toBe('2026-11-11T14:00')

    const at1350 = new Date(2026, 10, 11, 13, 50, 0)
    expect(candidateSlots(at1350)[0]).toBe('2026-11-11T14:30')

    const at1355 = new Date(2026, 10, 11, 13, 55, 0)
    expect(candidateSlots(at1355)[0]).toBe('2026-11-11T14:30')
  })
})

describe('isValidSlot', () => {
  it('accepts valid slots and rejects malformed or impossible calendar dates', () => {
    expect(isValidSlot('2026-11-11T14:30')).toBe(true)
    expect(isValidSlot('2026-02-28T09:00')).toBe(true)

    expect(isValidSlot('2026-02-31T09:00')).toBe(false)
    expect(isValidSlot('2026-13-01T09:00')).toBe(false)
    expect(isValidSlot('2026-11-11T25:00')).toBe(false)
    expect(isValidSlot('2026-11-11T14:60')).toBe(false)
    expect(isValidSlot('garbage')).toBe(false)
    expect(isValidSlot(null)).toBe(false)
    expect(isValidSlot(123)).toBe(false)
  })

  it('parses valid slot consistently', () => {
    const parsed = parseSlot('2026-11-11T14:30')
    expect(parsed.day).toBe('2026-11-11')
    expect(parsed.minutes).toBe(14 * 60 + 30)
    expect(parsed.date.getHours()).toBe(14)
    expect(parsed.date.getMinutes()).toBe(30)
  })
})
