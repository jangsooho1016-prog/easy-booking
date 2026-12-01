import { describe, expect, it } from 'vitest'
import { doctorsOf, USER } from '../../data'
import { openSlots } from '../../lib/schedule'
import { readBirth } from '../../pages/IdentityPages'
import {
  EMPTY_DRAFT,
  firstMissing,
  LEVEL,
  reduce,
  sanitizeBookings,
  sanitizeDraft,
  upcomingBookings,
  type Booking,
} from '../booking'

describe('booking state & sanitization', () => {
  const at = new Date(2026, 10, 11, 10, 5, 0)
  const doc = doctorsOf('saemmul')[0]
  const validSlot = openSlots(doc, at)[0]

  it('sanitizes malformed localStorage draft data safely without crashing', () => {
    expect(sanitizeDraft(null)).toEqual(EMPTY_DRAFT)
    expect(sanitizeDraft('bad')).toEqual(EMPTY_DRAFT)
    expect(sanitizeDraft({ started: false })).toEqual(EMPTY_DRAFT)

    const dirty = sanitizeDraft({
      started: true,
      hospitalId: 'non-existent',
      doctorId: doc.id,
      slot: 'not-a-slot',
      birthDigits: 'abc123456',
      visitReason: 'unknown',
    })
    expect(dirty.started).toBe(true)
    expect(dirty.hospitalId).toBeNull()
    expect(dirty.doctorId).toBeNull()
    expect(dirty.slot).toBeNull()
    expect(dirty.birthDigits).toBe('')
    expect(dirty.visitReason).toBeNull()
  })

  it('filters out corrupted entries from stored bookings', () => {
    const good: Booking = {
      id: 'b-1',
      hospitalId: 'saemmul',
      doctorId: doc.id,
      slot: validSlot,
      patientName: USER.name,
      visitReason: 'cold',
      createdAt: at.toISOString(),
    }
    const list = sanitizeBookings([
      good,
      { ...good, id: 'b-bad-slot', slot: '2026-02-31T99:99' },
      { ...good, id: 'b-bad-hosp', hospitalId: 'ghost' },
      null,
      'invalid',
    ])
    expect(list).toEqual([good])
    expect(upcomingBookings(list, at)).toHaveLength(1)
  })

  it('detects missing or conflicted slots via firstMissing', () => {
    let draft = reduce(EMPTY_DRAFT, { type: 'start' })
    draft = reduce(draft, { type: 'hospital', id: 'saemmul' })
    draft = reduce(draft, { type: 'doctor', id: doc.id, mode: 'fastest' })
    draft = reduce(draft, { type: 'slot', slot: validSlot })
    draft = reduce(draft, { type: 'nameConfirmed' })
    draft = reduce(draft, { type: 'digits', digits: USER.birth })
    draft = reduce(draft, { type: 'birthVerified' })
    draft = reduce(draft, { type: 'visitReason', reason: 'cold' })

    expect(firstMissing(draft, LEVEL.reason, at, [])).toBeNull()
    // Conflicted with an existing booking at the same slot
    expect(firstMissing(draft, LEVEL.reason, at, [{ doctorId: doc.id, slot: validSlot }])).toBe('/time')
    // Expired after slot time passes
    const afterSlot = new Date(2026, 10, 11, 18, 0, 0)
    expect(firstMissing(draft, LEVEL.reason, afterSlot, [])).toBe('/time')
  })

  it('validates real calendar dates in readBirth', () => {
    expect(readBirth('500101')).toBe('50년 1월 1일생')
    expect(readBirth('000229')).toBe('00년 2월 29일생')
    expect(readBirth('500231')).toBeNull()
    expect(readBirth('500431')).toBeNull()
    expect(readBirth('501301')).toBeNull()
    expect(readBirth('5001')).toBeNull()
  })
})
