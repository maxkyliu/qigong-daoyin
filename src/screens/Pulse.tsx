import { useEffect, useRef, useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { MEASURE_MS, useCameraPulse, type CameraPulse } from '../hooks/useCameraPulse'
import { useI18n } from '../i18n/I18nProvider'
import {
  appendPulse,
  latestComparison,
  loadPulseHistory,
  type PulseMoment,
  type PulseRecord,
} from '../lib/pulseHistory'

const RECENT = 5
const WAVE_W = 300
const WAVE_H = 70
const COPPETTI = 'https://doi.org/10.1177/2047487317702044'

interface PulseProps {
  /** Which reading this is; when omitted, 'after' if a 'before' was taken recently. */
  initialMoment?: PulseMoment
  onBack: () => void
  /** Injected in tests; the real camera otherwise. */
  usePulse?: () => CameraPulse
}

/** Default to 'after' when a 'before' reading was taken recently. */
function suggestedMoment(history: readonly PulseRecord[]): PulseMoment {
  const last = history.at(-1)
  return last?.moment === 'before' && Date.now() - Date.parse(last.at) < 3 * 60 * 60 * 1000 ? 'after' : 'before'
}

function Wave({ values }: { values: readonly number[] }) {
  if (values.length < 2) return <svg className="pulse-wave" viewBox={`0 0 ${WAVE_W} ${WAVE_H}`} aria-hidden="true" />
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const pts = values
    .map((v, i) => `${((i / (values.length - 1)) * WAVE_W).toFixed(1)},${(((v - min) / span) * (WAVE_H - 8) + 4).toFixed(1)}`)
    .join(' ')
  // a beat is a dip in red, so higher values are drawn lower: the trace reads like a pulse
  return (
    <svg className="pulse-wave" viewBox={`0 0 ${WAVE_W} ${WAVE_H}`} aria-hidden="true">
      <polyline points={pts} />
    </svg>
  )
}

const signed = (n: number): string => (n > 0 ? `+${n}` : String(n))

export function Pulse({ initialMoment, onBack, usePulse = useCameraPulse }: PulseProps) {
  const { t, lang } = useI18n()
  const pulse = usePulse()
  const [history, setHistory] = useState<readonly PulseRecord[]>(() => loadPulseHistory())
  const [moment, setMoment] = useState<PulseMoment>(() => initialMoment ?? suggestedMoment(history))
  const saved = useRef<object | null>(null)

  // store each finished reading once
  useEffect(() => {
    if (pulse.status !== 'done' || !pulse.result || saved.current === pulse.result) return
    saved.current = pulse.result
    const { bpm, rmssd } = pulse.result
    setHistory(appendPulse({ at: new Date().toISOString(), moment, bpm, rmssd }))
  }, [pulse.status, pulse.result, moment])

  const comparison = latestComparison(history)
  const secondsLeft = Math.ceil(((1 - pulse.progress) * MEASURE_MS) / 1000)
  const isBusy = pulse.status === 'starting' || pulse.status === 'measuring'
  const time = (iso: string): string =>
    new Date(iso).toLocaleString(lang === 'en' ? 'en' : 'zh-HK', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  return (
    <main className="page pulse">
      <ScreenHeader title={t('pulse.title')} onBack={onBack} />
      <p className="learn__intro">{t('pulse.intro')}</p>

      <div className="segmented" role="radiogroup" aria-label={t('pulse.moment')}>
        {(['before', 'after'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={moment === m}
            className={moment === m ? 'on' : ''}
            disabled={isBusy}
            onClick={() => setMoment(m)}
          >
            {t(`pulse.${m}`)}
          </button>
        ))}
      </div>

      <section className="pulse-panel" aria-live="polite">
        {pulse.status === 'measuring' ? (
          <>
            <p className="pulse-panel__count">
              {pulse.isFingerOn ? t('pulse.secondsLeft', { s: secondsLeft }) : t('pulse.placeFinger')}
            </p>
            <div className="pulse-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pulse.progress * 100)}>
              <span style={{ width: `${pulse.progress * 100}%` }} />
            </div>
            <Wave values={pulse.wave} />
            {!pulse.hasTorch && <p className="muted small">{t('pulse.noTorch')}</p>}
            <button type="button" className="btn btn--quiet" onClick={pulse.cancel}>
              {t('pulse.cancel')}
            </button>
          </>
        ) : (
          <>
            {pulse.status === 'starting' && <p>{t('pulse.starting')}</p>}
            {pulse.status === 'done' && pulse.result && (
              <div className="pulse-result">
                <p>
                  <strong>{pulse.result.bpm}</strong> {t('pulse.bpm')}
                </p>
                <p>
                  <strong>{pulse.result.rmssd}</strong> ms <span className="muted small">RMSSD</span>
                </p>
              </div>
            )}
            {pulse.status === 'failed' && <p className="pulse-panel__warn">{t('pulse.failed')}</p>}
            {pulse.status === 'denied' && <p className="pulse-panel__warn">{t('pulse.denied')}</p>}
            {pulse.status === 'unsupported' && <p className="pulse-panel__warn">{t('pulse.unsupported')}</p>}
            {pulse.status !== 'starting' && (
              <>
                <ol className="pulse-tips">
                  <li>{t('pulse.tip1')}</li>
                  <li>{t('pulse.tip2')}</li>
                  <li>{t('pulse.tip3')}</li>
                </ol>
                <button type="button" className="btn btn--primary" onClick={pulse.start}>
                  {pulse.status === 'idle' ? t('pulse.start') : t('pulse.again')}
                </button>
              </>
            )}
          </>
        )}
      </section>

      {comparison && (
        <section className="pulse-compare">
          <h2>{t('pulse.compare')}</h2>
          <dl>
            <dt>{t('pulse.hr')}</dt>
            <dd>
              {comparison.before.bpm} → {comparison.after.bpm} {t('pulse.bpm')}
              <span className="pulse-delta">{signed(comparison.after.bpm - comparison.before.bpm)}</span>
            </dd>
            <dt>{t('pulse.hrv')}</dt>
            <dd>
              {comparison.before.rmssd} → {comparison.after.rmssd} ms
              <span className="pulse-delta">{signed(comparison.after.rmssd - comparison.before.rmssd)}</span>
            </dd>
          </dl>
          <p className="muted small">{t('pulse.compareNote')}</p>
        </section>
      )}

      {history.length > 0 && (
        <section className="pulse-history">
          <h2>{t('pulse.recent')}</h2>
          <ul>
            {history
              .slice(-RECENT)
              .reverse()
              .map((r) => (
                <li key={r.at}>
                  <span>{time(r.at)}</span>
                  <span className="muted">{t(`pulse.${r.moment}`)}</span>
                  <span>
                    {r.bpm} {t('pulse.bpm')} · {r.rmssd} ms
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <p className="muted small liumai__note">
        {t('pulse.disclaimer')}{' '}
        <a href={COPPETTI} target="_blank" rel="noopener noreferrer">
          Coppetti et al., 2017
        </a>
      </p>
    </main>
  )
}
