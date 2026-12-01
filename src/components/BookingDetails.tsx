import { findDoctor, findHospital, visitReasonLabel, type VisitReasonId } from '../data'
import { slotParts, type Slot } from '../lib/time'

/** 병원·선생님·날짜와 시간·예약자(·방문 이유)를 깔끔한 예약 확인증 카드로 (FR-21, FR-22, FR-28) */
export function BookingDetails({
  hospitalId,
  doctorId,
  slot,
  patientName,
  visitReason,
}: {
  hospitalId: string
  doctorId: string
  slot: Slot
  patientName: string
  visitReason?: VisitReasonId | null
}) {
  const parts = slotParts(slot)
  const reason = visitReasonLabel(visitReason)
  const hospital = findHospital(hospitalId)
  const doctor = findDoctor(doctorId)
  const rows: { label: string; value: string; highlight?: boolean }[] = [
    { label: '병원', value: hospital?.name ?? '병원 정보 없음' },
    { label: '선생님', value: doctor ? `${doctor.name} 선생님` : '담당 선생님' },
    {
      label: '날짜와 시간',
      value: `${parts.word ? `${parts.word}, ` : ''}${parts.date} ${parts.time}`,
      highlight: true,
    },
    { label: '예약하시는 분', value: `${patientName} 님` },
    ...(reason ? [{ label: '방문 이유', value: reason }] : []),
  ]

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="h-1.5 bg-primary" aria-hidden="true" />
      <dl className="divide-y divide-border/70">
        {rows.map(({ label, value, highlight }) => (
          <div key={label} className="px-5 py-4">
            <dt className="text-body font-medium text-ink-muted">{label}</dt>
            <dd className={'mt-0.5 text-button font-bold ' + (highlight ? 'text-primary' : 'text-ink')}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
