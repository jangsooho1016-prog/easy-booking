/**
 * 알아들은 말을 화면의 답으로 바꾼다 (FR-33). 모두 순수 함수.
 * 음성 인식은 후보를 여러 개 주므로, 앞에서부터 처음 맞는 것을 쓴다.
 */
import { parseSlot, type Slot } from './time'

const squash = (text: string) => text.replace(/[\s.,!?~]/g, '')

/* ───────────── 예 / 아니요 ───────────── */

// "다른 병원으로 할게요", "안 할게요", "다시 고를게요"처럼 아니요 쪽 표현과 부정 구문을 먼저 확인한다
const NO_WORDS = [
  '아니',
  '아뇨',
  '아닙',
  '다시',
  '다른',
  '싫',
  '말고',
  '바꿔',
  '바꿀',
  '고를',
  '고르',
  '그만',
  '취소',
  '됐',
  '않',
  '틀렸',
  '틀려',
  '안할',
  '안하',
  '안맞',
  '안돼',
  '안되',
  '안갈',
  '안가',
  '안볼',
  '안봐',
  '안좋',
  '안그',
]

// 질문·망설임("어떻게 해요?", "어디예요?", "네? 뭐라고요?")은 긍정으로 오인하지 않는다
const UNCERTAIN_WORDS = ['어떻게', '어디', '뭐라고', '뭐예요', '뭐야', '뭔가', '무슨', '잠깐', '모르겠', '잘모르']

const YES_EXACT = /^(네+|예+|응+|어+|넵|넹|옙|네에|예에|네네|예예|응응|어어)$/
// "예약"이나 "어떻게"를 오인하지 않도록 앞말 뒤에 띄어쓰기·구두점이 있을 때만 시작 긍정으로 본다
const YES_PREFIX = /^(네|예|응|넵|넹|옙)(?:[\s.,!?~]+|$)/
const YES_WORDS = ['맞아', '맞습', '그래', '좋아', '할게', '해주', '해줘', '빨리', '그럴게']

export function matchYesNo(texts: string[]): 'yes' | 'no' | null {
  for (const raw of texts) {
    const trimmed = raw.trim()
    const text = squash(trimmed)
    if (!text) continue
    // "아니요, 다른 병원으로 할게요", "안 할게요"에도 "할게"가 들어 있으므로 부정을 먼저 본다
    if (NO_WORDS.some((w) => text.includes(w))) return 'no'
    if (UNCERTAIN_WORDS.some((w) => text.includes(w))) continue
    // "네?"처럼 물음표로 끝나는 되물음은 확정하지 않는다
    if (trimmed.endsWith('?') && YES_EXACT.test(text)) continue
    if (YES_EXACT.test(text) || YES_PREFIX.test(trimmed) || YES_WORDS.some((w) => text.includes(w))) return 'yes'
  }
  return null
}

/* ───────────── 시간 ───────────── */

const HOUR_WORDS: Record<string, number> = {
  열두: 12,
  열한: 11,
  열: 10,
  아홉: 9,
  여덟: 8,
  일곱: 7,
  여섯: 6,
  다섯: 5,
  네: 4,
  세: 3,
  두: 2,
  한: 1,
}

const SINO_DIGITS: Record<string, number> = {
  일: 1,
  이: 2,
  삼: 3,
  사: 4,
  오: 5,
  육: 6,
  칠: 7,
  팔: 8,
  구: 9,
}

// 긴 말부터 견주어야 "열두 시"가 "두 시"로 읽히지 않는다. "한 시간" 같은 기간 표현은 제외한다.
const HOUR_PATTERN = new RegExp(`(\\d{1,2}|${Object.keys(HOUR_WORDS).join('|')})시(?!간)`)
const PERIOD_PATTERN = /(오전|아침|새벽|오후|저녁|낮)/g

type SpokenTime = { period: 'am' | 'pm' | null; hour: number; minute: number }

function detectPeriod(text: string): 'am' | 'pm' | null {
  // "오전 말고 오후 2시"처럼 정정해 말한 경우 마지막으로 말한 시간대를 쓴다
  let last: 'am' | 'pm' | null = null
  for (const m of text.matchAll(PERIOD_PATTERN)) {
    const word = m[1]
    last = word === '오전' || word === '아침' || word === '새벽' ? 'am' : 'pm'
  }
  return last
}

/** "시" 뒤의 분 표현을 읽는다. 분을 알아들을 수 없으면 null, 분 언급이 없으면 0 */
function parseMinute(rest: string): number | null {
  if (!rest) return 0
  if (/^정각/.test(rest)) return 0

  const digitMin = rest.match(/^(\d{1,2})분/)
  if (digitMin) return Number(digitMin[1])

  // "2시 30", "두 시 30에"처럼 "분"을 생략한 숫자 분
  const bareDigits = rest.match(/^(\d{1,2})(?=$|에|쯤|으로|로|할|해|요|입|이|부)/)
  if (bareDigits) return Number(bareDigits[1])

  if (/^반(?=$|에|쯤|으로|로|할|해|요|입|이|부)/.test(rest)) return 30

  // 한글 분: "십분", "이십분", "삼십분", "사십오분", "오분" 등
  const koreanMin = rest.match(/^(?:(이|삼|사|오)?(십))?(일|이|삼|사|오|육|칠|팔|구)?분/)
  if (koreanMin && (koreanMin[2] || koreanMin[3])) {
    const tens = koreanMin[2] ? (koreanMin[1] ? SINO_DIGITS[koreanMin[1]] : 1) * 10 : 0
    const ones = koreanMin[3] ? SINO_DIGITS[koreanMin[3]] : 0
    return tens + ones
  }

  // "분"을 말했는데 숫자로 읽지 못한 경우(예: "몇 분")는 0분으로 묵살하지 않는다
  if (/^.+?분/.test(rest)) return null
  return 0
}

/** "오후 두 시 반", "2시 30분", "14:30" → 시·분. 시간으로 읽을 수 없으면 null */
export function parseSpokenTime(raw: string): SpokenTime | null {
  const text = squash(raw)
  const period = detectPeriod(text)

  const clock = text.match(/(\d{1,2}):(\d{2})/)
  if (clock) {
    const hour = Number(clock[1])
    const minute = Number(clock[2])
    if (hour > 23 || minute > 59) return null
    return { period, hour, minute }
  }

  const found = text.match(HOUR_PATTERN)
  if (!found || found.index === undefined) return null
  const hour = /^\d/.test(found[1]) ? Number(found[1]) : HOUR_WORDS[found[1]]
  if (hour === undefined) return null

  const rest = text.slice(found.index + found[0].length)
  const minute = parseMinute(rest)
  if (minute === null || hour > 23 || minute > 59) return null
  return { period, hour, minute }
}

/**
 * 말한 시간을 지금 예약할 수 있는 시간과 맞춰 본다.
 * 오전/오후를 말하지 않으면 둘 다 견주어, 열려 있는 시간이 하나뿐일 때만 고른다.
 * 'closed' = 시간은 알아들었지만 그 시간에 예약할 수 없음
 */
export function matchTime(texts: string[], slots: Slot[]): Slot | 'closed' | null {
  let understood = false
  for (const raw of texts) {
    const spoken = parseSpokenTime(raw)
    if (!spoken) continue
    understood = true

    const { period, hour, minute } = spoken
    let hours: number[]
    if (hour > 12) {
      hours = [hour]
    } else if (period === 'am') {
      hours = [hour === 12 ? 0 : hour]
    } else if (period === 'pm') {
      hours = [hour === 12 ? 12 : hour + 12]
    } else if (hour === 0) {
      hours = [0]
    } else if (hour === 12) {
      hours = [12]
    } else {
      hours = [hour, hour + 12]
    }

    const wanted = hours.map((h) => h * 60 + minute)
    const open = slots.filter((slot) => wanted.includes(parseSlot(slot).minutes))
    if (open.length === 1) return open[0]
  }
  return understood ? 'closed' : null
}
