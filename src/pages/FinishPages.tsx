import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { BigButton } from '../components/BigButton'
import { ButtonStack } from '../components/ButtonStack'
import { ScreenLayout } from '../components/ScreenLayout'
import { BookingDetails } from '../components/BookingDetails'
import { USER } from '../data'
import { useGoBack } from '../hooks/useGoBack'
import { measureResult } from '../lib/measure'
import { arriveByDate, dayWordOf, formatArriveBy, now } from '../lib/time'
import { firstMissing, LEVEL, useBooking } from '../state/booking'

/** 최종 확인 (FR-21) */
export function FinalConfirmPage() {
  const { draft, bookings, completeBooking } = useBooking()
  const navigate = useNavigate()
  const goBack = useGoBack('/visit-reason')
  const submittingRef = useRef(false)
  const [submitting, setSubmitting] = useState(false)

  const book = () => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmitting(true)

    const booking = completeBooking()
    if (booking) {
      navigate(`/done/${booking.id}`, { replace: true })
      return
    }
    // 읽는 사이에 예약 시각이 지났거나 다른 예약과 겹친 경우: 무반응으로 두지 않고 해당 단계로 안내한다
    submittingRef.current = false
    setSubmitting(false)
    const missing = firstMissing(draft, LEVEL.reason, now(), bookings)
    navigate(missing ?? '/time', { replace: true })
  }

  return (
    <ScreenLayout stage={4} question="이대로 예약할까요?" help="내용을 한 번 더 확인해 주세요." onBack={goBack}>
      <BookingDetails
        hospitalId={draft.hospitalId!}
        doctorId={draft.doctorId!}
        slot={draft.slot!}
        patientName={USER.name}
        visitReason={draft.visitReason}
      />
      <div className="mt-8">
        <BigButton disabled={submitting} onClick={book}>
          예약하기
        </BigButton>
      </div>
    </ScreenLayout>
  )
}

/** 예약 완료 (FR-22, FR-23) */
export function DonePage() {
  const { id } = useParams()
  const { bookings, draft, dispatch } = useBooking()
  const navigate = useNavigate()
  const booking = bookings.find((b) => b.id === id)

  // 완료 화면에 도착하면 진행 중이던 예약을 비운다
  useEffect(() => {
    if (booking && draft.started) dispatch({ type: 'reset' })
  }, [booking, draft.started, dispatch])

  if (!booking) return <Navigate to="/" replace />
  const measured = measureResult(booking.id)
  const at = now()
  const arriveAlreadyPassed = arriveByDate(booking.slot).getTime() <= at.getTime()

  return (
    <ScreenLayout
      question={
        <span className="flex flex-col items-start gap-4">
          <span
            aria-hidden="true"
            className="inline-flex size-[4.4rem] items-center justify-center rounded-full bg-primary-soft p-2"
          >
            <svg viewBox="0 0 64 64" className="size-full">
              <circle cx="32" cy="32" r="32" fill="var(--color-primary)" />
              <path
                d="M19 33l9 9 18-19"
                fill="none"
                stroke="#fff"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          예약이 끝났어요.
        </span>
      }
    >
      <div className="mb-5 flex items-start gap-3 rounded-card border border-primary/25 bg-primary-soft px-4 py-4">
        <svg
          viewBox="0 0 24 24"
          className="mt-1 size-[1.25em] shrink-0 text-primary"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <p className="text-button font-bold text-primary">
          {arriveAlreadyPassed
            ? '진료 시간이 곧 시작돼요. 지금 바로 병원으로 출발해 주세요.'
            : `${dayWordOf(booking.slot, at)} ${formatArriveBy(booking.slot)}까지 병원에 오시면 됩니다.`}
        </p>
      </div>
      <BookingDetails {...booking} />
      <div className="mt-7">
        <ButtonStack>
          <BigButton onClick={() => navigate('/my')}>내 예약 보기</BigButton>
          <BigButton variant="secondary" onClick={() => navigate('/')}>
            처음으로
          </BigButton>
        </ButtonStack>
      </div>
      {/* 측정 모드(?measure=1)일 때만 보인다 (FR-34) */}
      {measured && (
        <section
          aria-labelledby="measure-title"
          className="mt-7 rounded-card border border-border bg-surface px-5 py-4 text-body text-ink shadow-card"
        >
          <h2 id="measure-title" className="font-bold text-primary">
            측정 결과
          </h2>
          <ul className="mt-2 flex flex-col gap-1">
            <li>걸린 시간: {measured.seconds}초</li>
            <li>본인 확인 오입력: {measured.birthErrors}번</li>
            <li>"이전으로" 사용: {measured.backs}번</li>
          </ul>
        </section>
      )}
    </ScreenLayout>
  )
}
