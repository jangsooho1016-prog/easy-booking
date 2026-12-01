import { describe, expect, it } from 'vitest'
import { matchTime, matchYesNo, parseSpokenTime } from '../voiceMatch'

describe('matchYesNo', () => {
  it('recognizes affirmative Korean utterances', () => {
    expect(matchYesNo(['네'])).toBe('yes')
    expect(matchYesNo(['예'])).toBe('yes')
    expect(matchYesNo(['응'])).toBe('yes')
    expect(matchYesNo(['어'])).toBe('yes')
    expect(matchYesNo(['네, 여기로 할게요'])).toBe('yes')
    expect(matchYesNo(['네 빨리 볼게요'])).toBe('yes')
    expect(matchYesNo(['맞아요'])).toBe('yes')
    expect(matchYesNo(['좋아요'])).toBe('yes')
    expect(matchYesNo(['그걸로 해주세요'])).toBe('yes')
  })

  it('recognizes negative utterances even when they contain affirmative stems', () => {
    expect(matchYesNo(['아니요'])).toBe('no')
    expect(matchYesNo(['다른 병원으로 할게요'])).toBe('no')
    expect(matchYesNo(['다시 고를게요'])).toBe('no')
    expect(matchYesNo(['안 할게요'])).toBe('no')
    expect(matchYesNo(['예약 안 할게요'])).toBe('no')
    expect(matchYesNo(['안 맞아요'])).toBe('no')
    expect(matchYesNo(['맞지 않아요'])).toBe('no')
    expect(matchYesNo(['예약 취소'])).toBe('no')
    expect(matchYesNo(['됐어요'])).toBe('no')
    expect(matchYesNo(['그만할게요'])).toBe('no')
    expect(matchYesNo(['네, 안 할게요'])).toBe('no')
  })

  it('does not falsely match questions or hesitation utterances starting with 어/예/네', () => {
    expect(matchYesNo(['어떻게 해요?'])).toBeNull()
    expect(matchYesNo(['어디예요?'])).toBeNull()
    expect(matchYesNo(['네? 뭐라고요?'])).toBeNull()
    expect(matchYesNo(['네?'])).toBeNull()
    expect(matchYesNo(['잠깐만요'])).toBeNull()
    expect(matchYesNo(['예약'])).toBeNull()
    expect(matchYesNo(['어쩌지'])).toBeNull()
    expect(matchYesNo(['   '])).toBeNull()
  })
})

describe('parseSpokenTime', () => {
  it('parses standard Korean and numeric time formats', () => {
    expect(parseSpokenTime('오후 두 시 반')).toEqual({ period: 'pm', hour: 2, minute: 30 })
    expect(parseSpokenTime('오전 10시 30분')).toEqual({ period: 'am', hour: 10, minute: 30 })
    expect(parseSpokenTime('14:30')).toEqual({ period: null, hour: 14, minute: 30 })
    expect(parseSpokenTime('열두 시')).toEqual({ period: null, hour: 12, minute: 0 })
    expect(parseSpokenTime('2시 30')).toEqual({ period: null, hour: 2, minute: 30 })
    expect(parseSpokenTime('두 시 정각')).toEqual({ period: null, hour: 2, minute: 0 })
  })

  it('parses Korean word minutes instead of truncating to 0', () => {
    expect(parseSpokenTime('두 시 십분')).toEqual({ period: null, hour: 2, minute: 10 })
    expect(parseSpokenTime('오후 두 시 이십분')).toEqual({ period: 'pm', hour: 2, minute: 20 })
    expect(parseSpokenTime('오후 두 시 삼십분')).toEqual({ period: 'pm', hour: 2, minute: 30 })
    expect(parseSpokenTime('세 시 사십오분')).toEqual({ period: null, hour: 3, minute: 45 })
    expect(parseSpokenTime('오후 두 시 오분')).toEqual({ period: 'pm', hour: 2, minute: 5 })
  })

  it('rejects duration phrases and invalid clock values', () => {
    expect(parseSpokenTime('한 시간 뒤')).toBeNull()
    expect(parseSpokenTime('두 시간 후')).toBeNull()
    expect(parseSpokenTime('99:99')).toBeNull()
    expect(parseSpokenTime('25시')).toBeNull()
    expect(parseSpokenTime('2시 70분')).toBeNull()
    expect(parseSpokenTime('두 시 몇 분')).toBeNull()
  })

  it('uses the last corrected period when user corrects themselves', () => {
    expect(parseSpokenTime('오전 말고 오후 2시')).toEqual({ period: 'pm', hour: 2, minute: 0 })
    expect(parseSpokenTime('오후 말고 오전 10시 30분')).toEqual({ period: 'am', hour: 10, minute: 30 })
  })
})

describe('matchTime', () => {
  const slots = ['2026-11-11T10:00', '2026-11-11T12:00', '2026-11-11T14:00', '2026-11-11T14:30']

  it('matches open slots cleanly', () => {
    expect(matchTime(['오후 두 시 반'], slots)).toBe('2026-11-11T14:30')
    expect(matchTime(['10시'], slots)).toBe('2026-11-11T10:00')
    expect(matchTime(['열두 시'], slots)).toBe('2026-11-11T12:00')
    expect(matchTime(['오전 말고 오후 2시'], slots)).toBe('2026-11-11T14:00')
  })

  it('returns closed for valid non-30-minute times instead of booking :00', () => {
    expect(matchTime(['두 시 십분'], slots)).toBe('closed')
    expect(matchTime(['오후 2시 20분'], slots)).toBe('closed')
  })

  it('does not map 0시 or 오전 12시 to noon (12:00)', () => {
    expect(matchTime(['0시'], slots)).toBe('closed')
    expect(matchTime(['오전 12시'], slots)).toBe('closed')
    expect(matchTime(['오후 12시'], slots)).toBe('2026-11-11T12:00')
  })

  it('returns null for unparseable or invalid utterances', () => {
    expect(matchTime(['한 시간 뒤'], slots)).toBeNull()
    expect(matchTime(['99:99'], slots)).toBeNull()
  })
})
