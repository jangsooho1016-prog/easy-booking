import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useRewind } from '../hooks/useRewind'
import { now } from '../lib/time'
import { firstMissing, saveDraftRoute, useBooking, type Level } from '../state/booking'
import { ResumePrompt } from './ResumePrompt'

/**
 * 흐름 화면을 감싼다.
 * 1. 새로고침·다시 열기로 저장된 예약이 있으면 이 주소 그대로 "이어서 할까요?"를 먼저 묻는다 (FR-26).
 *    [이어서 할게요]를 누르면 같은 화면이 나오고, 브라우저 기록도 그대로 쓸 수 있다.
 * 2. 앞 단계가 비어 있으면(직접 접속 등) 아직 고르지 않은 첫 화면으로 보낸다.
 * 3. 지금 화면 주소를 저장해 두어 다음에 이어서 할 곳으로 쓴다.
 */
export function Guard({ need, children }: { need: Level; children: ReactNode }) {
  const { draft, bookings, completing, dispatch, resumePending, setResumePending } = useBooking()
  const location = useLocation()
  const rewind = useRewind()
  const [rewinding, setRewinding] = useState(false)
  const missing = firstMissing(draft, need, now(), bookings)
  const showing = !resumePending && !rewinding && !completing && !missing

  useEffect(() => {
    if (showing) saveDraftRoute(location.pathname + location.search)
  }, [showing, location.pathname, location.search])

  if (rewinding || completing) return null

  if (resumePending && draft.started) {
    return (
      <ResumePrompt
        draft={draft}
        booked={bookings}
        onContinue={() => setResumePending(false)}
        onRestart={() => {
          setRewinding(true)
          // 기록을 되감은 뒤에 상태를 새로 시작해 중간 화면 깜빡임·음성 겹침을 막는다
          rewind((navigate) => {
            setResumePending(false)
            dispatch({ type: 'start' })
            navigate('/', { replace: true })
            navigate('/hospital')
          })
        }}
        onDiscard={() => {
          setRewinding(true)
          rewind((navigate) => {
            setResumePending(false)
            dispatch({ type: 'reset' })
            navigate('/', { replace: true })
          })
        }}
      />
    )
  }
  if (missing) return <Navigate to={missing} replace />
  return children
}
