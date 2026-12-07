import type { Phase } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'

interface BreathDialProps {
  phase: Phase
  secondsLeft: number
  isActive: boolean
  /** Seconds the current phase lasts, so the ring grows/shrinks in step with the breath. */
  duration: number
  /** An extra line under the countdown, e.g. the swirl's circle count. */
  detail?: string
}

/** Phase name + countdown. The ring grows on inhale and shrinks on exhale via CSS. */
export function BreathDial({ phase, secondsLeft, isActive, duration, detail }: BreathDialProps) {
  const { t } = useI18n()
  return (
    <div className={`breath-dial breath-dial--${isActive ? phase : 'idle'}`} aria-hidden={!isActive}>
      <span className="breath-dial__ring" style={{ transition: `transform ${duration}s ease-in-out, border-color 600ms, box-shadow 600ms` }} />
      <span className="breath-dial__phase">{isActive ? t(`phase.${phase}`) : '·'}</span>
      <span className="breath-dial__secs">{isActive ? secondsLeft : ''}</span>
      {detail && <span className="breath-dial__detail">{detail}</span>}
    </div>
  )
}
