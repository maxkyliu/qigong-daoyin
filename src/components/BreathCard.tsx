import type { CSSProperties } from 'react'
import { getAcupoint } from '../data/acupoints'
import { BREATH_CARDS, CARD_BREATHS, CARD_RATIO, loopChannel, pointReached, trailHead, type CardMoment } from '../data/meridianBreath'
import { findMeridian, type Meridian } from '../data/meridians'
import type { HalfBreath } from '../lib/breathRun'
import type { ClockStatus } from '../hooks/useSessionClock'
import { useI18n } from '../i18n/I18nProvider'
import { BreathDial } from './BreathDial'
import { shortName } from './figureLabels'

interface LiveProps {
  m: Meridian
  moment: CardMoment
  onStop: () => void
}

/** The channel the light rides on this breath, and its travelling line. */
function leg(m: Meridian, phase: HalfBreath): { channel: Meridian; line: { zh: string; en: string } } {
  const channel = findMeridian(loopChannel(m.id, phase))
  return { channel, line: BREATH_CARDS[channel.id][phase] }
}

/** Below the 3D figure while a card runs: the breath, its count, the 穴 the light has reached, and what to picture. */
export function BreathCardLive({ m, moment, onStop }: LiveProps) {
  const { t, pick } = useI18n()
  const { channel, line } = leg(m, moment.phase)
  const reached = pointReached(channel.id, trailHead(moment.progress))
  const point = reached >= 0 ? getAcupoint(channel.pointIds[reached]) : null
  return (
    <div className="breath-live" style={{ '--sword': channel.color } as CSSProperties}>
      <BreathDial
        phase={moment.phase}
        secondsLeft={moment.secondsLeft}
        isActive
        duration={moment.duration}
        detail={t('mer.card.count', { n: moment.breath + 1, total: CARD_BREATHS })}
      />
      <p className="breath-live__point">
        <span className="breath-live__channel">{pick(channel.name)}</span>
        {point && (
          <>
            {' · '}
            <strong>{shortName(pick(point.name))}</strong> <span className="key-points__code">{point.code}</span>
          </>
        )}
      </p>
      <p className="breath-live__text" aria-live="polite">
        {pick(line)}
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
  const isRunning = status === 'running' || status === 'paused'
  const partner = findMeridian(loopChannel(m.id, BREATH_CARDS[m.id].travel === 'inhale' ? 'exhale' : 'inhale'))
  return (
    <section className="sword-card breath-card" style={{ '--sword': m.color } as CSSProperties} aria-labelledby="breath-card-title">
      <h2 id="breath-card-title">{t('mer.card.title')}</h2>
      <p className="breath-card__path">{t('mer.card.loop', { a: pick(m.name), b: pick(partner.name) })}</p>
      <ol className="breath-card__steps">
        {(['inhale', 'exhale'] as const).map((phase) => {
          const { channel, line } = leg(m, phase)
          const card = BREATH_CARDS[channel.id]
          const [from, to] = [card.fromPointId, card.toPointId].map((id) => shortName(pick(getAcupoint(id).name)))
          return (
            <li key={phase} className={isRunning && moment.phase === phase ? 'is-on' : undefined} style={{ '--sword': channel.color } as CSSProperties}>
              <strong>
                {t(`phase.${phase}`)} {CARD_RATIO[phase]}s · {pick(channel.name)} {from} → {to}
              </strong>
              <span>{pick(line)}</span>
            </li>
          )
        })}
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
