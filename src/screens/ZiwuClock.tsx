import { ResearchLink } from '../components/ResearchLink'
import { useMemo, useState, type CSSProperties } from 'react'
import { shortName } from '../components/figureLabels'
import { ScreenHeader } from '../components/ScreenHeader'
import { ZiwuWheel } from '../components/ZiwuWheel'
import { getAcupoint } from '../data/acupoints'
import { meridianAtHour, meridianFromArg, neighbour, slotLabel, type Meridian } from '../data/meridians'
import { useI18n } from '../i18n/I18nProvider'
import { prefersReducedMotion } from '../lib/device'

interface ZiwuClockProps {
  /** A channel code to open on; otherwise the channel of the current hour. */
  initialId?: string
  /** Opens the channel on the 3D twelve-channel map. */
  onMap: (id: string) => void
  onBack: () => void
  /** Clock time now, in hours; injectable for tests. */
  nowHour?: number
}

const clockHourNow = (): number => {
  const d = new Date()
  return d.getHours() + d.getMinutes() / 60
}

function AdviceCard({ m, isNow, onMap }: { m: Meridian; isNow: boolean; onMap: (id: string) => void }) {
  const { t, pick } = useI18n()
  const point = m.advicePointId ? getAcupoint(m.advicePointId) : null
  return (
    <section className="sword-card ziwu-card" style={{ '--sword': m.color } as CSSProperties} aria-live="polite">
      <p className="ziwu-card__slot">
        {pick(m.branch)} {slotLabel(m)}
        {isNow && <span className="meridian-card__now">{t('mer.now')}</span>}
      </p>
      <h2>{pick(m.name)}</h2>
      <h3>{t('clock.advice')}</h3>
      <p className="ziwu-card__advice">{pick(m.advice)}</p>
      {point && (
        <p className="ziwu-card__point">
          <strong>
            {shortName(pick(point.name))} <span className="key-points__code">{point.code}</span>
          </strong>
          {point.location && <span>{pick(point.location)}</span>}
        </p>
      )}
      <button type="button" className="btn" onClick={() => onMap(m.id)}>
        {t('clock.toMap')}
      </button>
    </section>
  )
}

/** Spec §5.1 and §8.4: turn the 24-hour dial to see which channel's qi is at its peak, with its advice. */
export function ZiwuClock({ initialId, onMap, onBack, nowHour }: ZiwuClockProps) {
  const { t } = useI18n()
  const [clockNow] = useState(clockHourNow)
  const hourNow = nowHour ?? clockNow
  const now = meridianAtHour(hourNow)
  const [selected, setSelected] = useState<Meridian>(() => meridianFromArg(initialId) ?? now)
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const step = (by: number): void => setSelected(neighbour(selected, by))

  return (
    <main className="page ziwu">
      <ScreenHeader title={t('clock.title')} onBack={onBack} />
      <p className="learn__intro">{t('clock.intro')}</p>

      <div className="ziwu__dial">
        <ZiwuWheel selected={selected} onSelect={setSelected} nowHour={hourNow} reducedMotion={reducedMotion} />
        <p className="view3d-hint ziwu__hint">{t('clock.hint')}</p>
      </div>

      <div className="ziwu__steps">
        <button type="button" className="btn btn--small" onClick={() => step(-1)}>
          ‹ {t('clock.prev')}
        </button>
        <button type="button" className="btn btn--small" disabled={selected.id === now.id} onClick={() => setSelected(now)}>
          {t('clock.now')}
        </button>
        <button type="button" className="btn btn--small" onClick={() => step(1)}>
          {t('clock.next')} ›
        </button>
      </div>

      <AdviceCard m={selected} isNow={selected.id === now.id} onMap={onMap} />
      <p className="muted small liumai__note">{t('clock.note')}</p>
      <ResearchLink claimId="ziwu" />
    </main>
  )
}
