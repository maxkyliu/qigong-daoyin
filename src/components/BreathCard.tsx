import type { CSSProperties } from 'react'
import { getAcupoint } from '../data/acupoints'
import { BREATH_CARDS, CARD_BREATHS, CARD_RATIO, type CardMoment } from '../data/meridianBreath'
import type { Meridian } from '../data/meridians'
import type { ClockStatus } from '../hooks/useSessionClock'
import { useI18n } from '../i18n/I18nProvider'
import { BreathDial } from './BreathDial'
import { shortName } from './figureLabels'

interface LiveProps {
  m: Meridian
  moment: CardMoment
  onStop: () => void
}

/** Over the 3D figure while a card runs: the breath, its count, and what to picture now. */
export function BreathCardLive({ m, moment, onStop }: LiveProps) {
  const { t, pick } = useI18n()
  const card = BREATH_CARDS[m.id]
  return (
    <div className="breath-live" style={{ '--sword': m.color } as CSSProperties}>
      <BreathDial
        phase={moment.phase}
        secondsLeft={moment.secondsLeft}
        isActive
        duration={moment.duration}
        detail={t('mer.card.count', { n: moment.breath + 1, total: CARD_BREATHS })}
      />
      <p className="breath-live__text" aria-live="polite">
        {pick(card[moment.phase])}
      </p>
      <button type="button" className="btn btn--small btn--quiet" onClick={onStop}>
        {t('practice.stop')}
      </button>
    </div>
  )
}

interface CardProps {
  m: Meridian
  status: ClockStatus
  moment: CardMoment
  onStart: () => void
}

/** Spec §8.4 臟腑氣血意念導引卡片: the channel's breathing card, with its two lines and a start button. */
export function BreathCard({ m, status, moment, onStart }: CardProps) {
  const { t, pick } = useI18n()
  const card = BREATH_CARDS[m.id]
  const isRunning = status === 'running' || status === 'paused'
  const [from, to] = [card.fromPointId, card.toPointId].map((id) => shortName(pick(getAcupoint(id).name)))
  return (
    <section className="sword-card breath-card" style={{ '--sword': m.color } as CSSProperties} aria-labelledby="breath-card-title">
      <h2 id="breath-card-title">{t('mer.card.title')}</h2>
      <p className="breath-card__path">
        {from} → {to} · {t(card.travel === 'inhale' ? 'mer.card.onInhale' : 'mer.card.onExhale')}
      </p>
      <ol className="breath-card__steps">
        {(['inhale', 'exhale'] as const).map((phase) => (
          <li key={phase} className={isRunning && moment.phase === phase ? 'is-on' : undefined}>
            <strong>
              {t(`phase.${phase}`)} {CARD_RATIO[phase]}s
            </strong>
            <span>{pick(card[phase])}</span>
          </li>
        ))}
      </ol>
      {!isRunning && (
        <button type="button" className="btn btn--primary" onClick={onStart}>
          {t('mer.card.start', { n: CARD_BREATHS })}
        </button>
      )}
      <p className="muted small">{t('mer.card.note')}</p>
    </section>
  )
}
