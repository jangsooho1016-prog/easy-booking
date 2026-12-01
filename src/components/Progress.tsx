/** 진행 안내 4단계 (PRD 5장) */
export const STAGES = ['병원·선생님', '시간', '본인 확인', '마지막 확인'] as const
export type Stage = 1 | 2 | 3 | 4

/**
 * "4단계 중 2단계"를 글자로 보여 주고(PRD 4.3), 현재 단계 이름과 진행 막대를 깔끔하게 함께 표시한다.
 */
export function Progress({ stage }: { stage: Stage }) {
  return (
    <div className="rounded-button border border-border/80 bg-surface px-4 py-2.5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
        <p className="text-body font-bold text-primary">
          {STAGES.length}단계 중 {stage}단계
        </p>
        <p className="text-body font-semibold text-ink-muted">{STAGES[stage - 1]}</p>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {STAGES.map((name, i) => (
          <span
            key={name}
            className={
              'h-2 flex-1 rounded-full transition-colors duration-200 ' +
              (i < stage ? 'bg-primary' : 'bg-surface-subtle')
            }
          />
        ))}
      </div>
    </div>
  )
}
