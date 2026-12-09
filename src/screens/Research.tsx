import { useEffect, useRef } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { breathsPerMinute, EVIDENCE_LEVELS, RESEARCH, type ResearchClaim } from '../data/research'
import type { BreathRatio } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'

/** Within this range the pace counts as the ~6 breaths/min "resonance" pace of HRV studies. */
const RESONANCE_MIN = 5
const RESONANCE_MAX = 7

interface ResearchProps {
  ratio: BreathRatio
  onBack: () => void
  onPulse: () => void
  /** A claim to scroll to and highlight, from `#/research/<id>`. */
  focus?: string
}

function ClaimCard({ c, isFocus }: { c: ResearchClaim; isFocus: boolean }) {
  const { pick } = useI18n()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!isFocus) return
    ref.current?.scrollIntoView?.({ block: 'start' })
    ref.current?.focus({ preventScroll: true })
  }, [isFocus])
  return (
    <article
      ref={ref}
      id={`claim-${c.id}`}
      tabIndex={isFocus ? -1 : undefined}
      className={`claim claim--${c.level}${isFocus ? ' is-focus' : ''}`}
      aria-current={isFocus ? 'true' : undefined}
    >
      <h3>{pick(c.claim)}</h3>
      <p>{pick(c.finding)}</p>
      {c.forYou && <p className="claim__for-you">{pick(c.forYou)}</p>}
      <ul className="claim__sources">
        {c.sources.map((s) =>
          s.url ? (
            <li key={s.label}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </li>
          ) : (
            <li key={s.label}>{s.label}</li>
          ),
        )}
      </ul>
    </article>
  )
}

export function Research({ ratio, onBack, onPulse, focus }: ResearchProps) {
  const { t } = useI18n()
  const bpm = breathsPerMinute(ratio)
  const isResonant = bpm >= RESONANCE_MIN && bpm <= RESONANCE_MAX

  return (
    <main className="page research">
      <ScreenHeader title={t('research.title')} onBack={onBack} />
      <p className="learn__intro">{t('research.intro')}</p>

      <section className={isResonant ? 'pace-card pace-card--on' : 'pace-card'}>
        <p className="pace-card__label">{t('research.pace.label')}</p>
        <p className="pace-card__value">
          <strong>{bpm}</strong> {t('research.pace.unit')}
        </p>
        <p className="small">{isResonant ? t('research.pace.resonant') : t('research.pace.other')}</p>
      </section>

      <ul className="level-legend" aria-label={t('research.legend')}>
        {EVIDENCE_LEVELS.map((l) => (
          <li key={l} className={`claim--${l}`}>
            <span className="claim__badge">{t(`research.level.${l}`)}</span>
            <span className="small">{t(`research.level.${l}.desc`)}</span>
          </li>
        ))}
      </ul>

      {EVIDENCE_LEVELS.map((l) => (
        <section key={l} className="claim-group" aria-labelledby={`level-${l}`}>
          <h2 id={`level-${l}`}>{t(`research.level.${l}`)}</h2>
          {RESEARCH.filter((c) => c.level === l).map((c) => (
            <ClaimCard key={c.id} c={c} isFocus={c.id === focus} />
          ))}
        </section>
      ))}

      <section className="routine-card pulse-cta">
        <h2>{t('research.cta.title')}</h2>
        <p>{t('research.cta.body')}</p>
        <div className="routine-card__actions">
          <button type="button" className="btn btn--primary" onClick={onPulse}>
            {t('research.cta.button')}
          </button>
        </div>
      </section>

      <p className="muted small liumai__note">{t('research.footnote')}</p>
    </main>
  )
}
