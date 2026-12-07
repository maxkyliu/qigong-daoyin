import { useState } from 'react'
import { DumbbellChart, type DumbbellPoint } from '../components/DumbbellChart'
import { ScreenHeader } from '../components/ScreenHeader'
import { routineTitleKey } from '../data/routines'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'
import { practiceStats } from '../lib/practiceStats'
import { loadPulseHistory, pulsePairs, type PulseComparison } from '../lib/pulseHistory'
import type { SessionRecord } from '../lib/settings'

/** Most recent before/after pairs charted; older ones stay in the table. */
const CHART_PAIRS = 10
const LIST_SESSIONS = 30

interface HistoryProps {
  history: readonly SessionRecord[]
  onPulse: () => void
  onBack: () => void
}

export function History({ history, onPulse, onBack }: HistoryProps) {
  const { t, lang } = useI18n()
  const [pairs] = useState<readonly PulseComparison[]>(() => pulsePairs(loadPulseHistory()))
  const [selected, setSelected] = useState<string | null>(null)
  const stats = practiceStats(history)
  const locale = lang === 'en' ? 'en' : 'zh-HK'
  const day = (iso: string): string => new Date(iso).toLocaleDateString(locale, { month: 'numeric', day: 'numeric' })
  const when = (iso: string): string =>
    new Date(iso).toLocaleString(locale, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })

  const recent = pairs.slice(-CHART_PAIRS)
  const series = (pick: (r: PulseComparison['before']) => number): DumbbellPoint[] =>
    recent.map((p) => ({ id: p.after.at, label: day(p.after.at), before: pick(p.before), after: pick(p.after) }))
  const focus = recent.find((p) => p.after.at === selected) ?? recent.at(-1)

  return (
    <main className="page history">
      <ScreenHeader title={t('history.title')} onBack={onBack} />

      <ul className="stat-tiles">
        <li>
          <strong>{stats.thisWeek}</strong>
          <span>{t('history.thisWeek')}</span>
        </li>
        <li>
          <strong>{stats.streak}</strong>
          <span>{t('history.streak')}</span>
        </li>
        <li>
          <strong>{stats.total}</strong>
          <span>{t('history.total')}</span>
        </li>
      </ul>

      <section className="history-pulse" aria-labelledby="pulse-trend">
        <h2 id="pulse-trend">{t('history.pulse')}</h2>
        {recent.length === 0 ? (
          <div className="history-empty">
            <p>{t('history.pulse.empty')}</p>
            <button type="button" className="btn btn--small" onClick={onPulse}>
              {t('home.pulse')}
            </button>
          </div>
        ) : (
          <>
            <ul className="dumbbell-legend">
              <li className="dumbbell-legend__before">{t('pulse.before')}</li>
              <li className="dumbbell-legend__after">{t('pulse.after')}</li>
            </ul>
            <DumbbellChart
              title={t('pulse.hr')}
              unit={t('pulse.bpm')}
              points={series((r) => r.bpm)}
              selectedId={focus?.after.at ?? null}
              onSelect={setSelected}
            />
            <DumbbellChart
              title={t('pulse.hrv')}
              unit="RMSSD ms"
              points={series((r) => r.rmssd)}
              selectedId={focus?.after.at ?? null}
              onSelect={setSelected}
            />
            {focus && (
              <p className="history-focus" aria-live="polite">
                {t('history.pulse.focus', {
                  date: when(focus.after.at),
                  hr0: focus.before.bpm,
                  hr1: focus.after.bpm,
                  v0: focus.before.rmssd,
                  v1: focus.after.rmssd,
                })}
              </p>
            )}
            <p className="muted small">{t('pulse.compareNote')}</p>
          </>
        )}
      </section>

      <section className="history-sessions" aria-labelledby="sessions">
        <h2 id="sessions">{t('history.sessions')}</h2>
        {history.length === 0 ? (
          <p className="muted">{t('history.sessions.empty')}</p>
        ) : (
          <table className="history-table">
            <thead>
              <tr>
                <th scope="col">{t('history.col.when')}</th>
                <th scope="col">{t('history.col.routine')}</th>
                <th scope="col">{t('history.col.cycles')}</th>
              </tr>
            </thead>
            <tbody>
              {[...history]
                .reverse()
                .slice(0, LIST_SESSIONS)
                .map((r) => {
                  const title = routineTitleKey(r.routineId)
                  const feelings = r.feelings.filter((f) => f !== 'none')
                  return (
                    <tr key={r.endedAt}>
                      <td>{when(r.endedAt)}</td>
                      <td>
                        {title ? t(title as MessageKey) : <span className="muted">—</span>}
                        {feelings.length > 0 && (
                          <span className="history-feelings">
                            {feelings.map((f) => t(`selfcheck.${f}` as MessageKey)).join('・')}
                          </span>
                        )}
                      </td>
                      <td>{r.cycles}</td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        )}
      </section>
    </main>
  )
}
