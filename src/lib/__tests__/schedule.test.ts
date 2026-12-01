import { describe, expect, it } from 'vitest'
import { doctorsOf } from '../../data'
import { fastestDoctor, isSlotOpen, openSlots } from '../schedule'

describe('schedule', () => {
  const at = new Date(2026, 10, 11, 10, 5, 0)
  const [doc1, doc2] = doctorsOf('saemmul')

  it('keeps 17:30 open for the first doctor before cutoff', () => {
    const lateAt = new Date(2026, 10, 11, 17, 15, 0)
    expect(openSlots(doc1, lateAt)).toEqual(['2026-11-11T17:30'])
  })

  it('excludes already booked slots to prevent double-booking', () => {
    const initial = openSlots(doc1, at)
    expect(initial.length).toBeGreaterThan(2)
    const firstSlot = initial[0]

    const booked = [{ doctorId: doc1.id, slot: firstSlot }]
    expect(openSlots(doc1, at, booked)).not.toContain(firstSlot)
    expect(isSlotOpen(doc1, firstSlot, at, booked)).toBe(false)
    // Also prevents overlapping appointment at the same minute with another doctor
    expect(openSlots(doc2, at, booked)).not.toContain(firstSlot)
  })

  it('fastestDoctor advances to next available slot after booking', () => {
    const first = fastestDoctor('saemmul', at)
    expect(first).not.toBeNull()
    const next = fastestDoctor('saemmul', at, [{ doctorId: first!.doctor.id, slot: first!.slot }])
    expect(next).not.toBeNull()
    expect(next!.slot).not.toBe(first!.slot)
  })
})
