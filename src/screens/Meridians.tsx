import { ResearchLink } from '../components/ResearchLink'
import { lazy, Suspense, useCallback, useMemo, useRef, useState, type CSSProperties } from 'react'
import { BreathCard, BreathCardLive } from '../components/BreathCard'
import type { BreathFlowHandle } from '../components/Meridians3D'
import { shortName } from '../components/figureLabels'
import { ScreenHeader } from '../components/ScreenHeader'
import { getAcupoint } from '../data/acupoints'
import type { GuidedBreath } from '../data/meridianBreath'
import { MERIDIAN_GROUPS, MERIDIANS, meridianAtHour, meridianFromArg, slotLabel, type Meridian, type MeridianGroup } from '../data/meridians'
import type { MessageKey } from '../i18n/translate'
import { useI18n } from '../i18n/I18nProvider'
import { useCardGuide } from '../hooks/useCardGuide'
import { prefersReducedMotion, supportsWebGL } from '../lib/device'
import type { Settings } from '../lib/settings'

const Meridians3D = lazy(() => import('../components/Meridians3D'))

type Filter = MeridianGroup | 'all'
const FILTERS: readonly Filter[] = ['all', ...MERIDIAN_GROUPS]


interface MeridiansProps {
  /** A channel code to open on (e.g. 'ki'); otherwise the channel of the current hour. */
  initialId?: string
  /** Opens a 六脈神劍 sword or the pathways table. */
  onSword: (swordId: string) => void
  onAtlas: () => void
  /** Opens the 子午流注 dial on a channel. */
  onClock: (id: string) => void
  onBack: () => void
  settings: Settings
  /** A breathing card finished (or stopped after at least one breath). */
  onCardFinish: (meridianId: string, breaths: number) => void
  /** Clock hour now, for 子午流注; injectable for tests. */
  hour?: number
}

function MeridianCard({ m, isNow, onSword }: { m: Meridian; isNow: boolean; onSword: (id: string) => void }) {
  const { t, pick } = useI18n()
  return (
    <section className="sword-card meridian-card" style={{ '--sword': m.color } as CSSProperties} aria-live="polite">
      <h2>
        {pick(m.name)}
        {isNow && <span className="meridian-card__now">{t('mer.now')}</span>}
      </h2>
      <dl>
        <dt>{t('mer.organ')}</dt>
        <dd>
          {pick(m.organName)}
          {m.organ === 'tripleBurner' && <span className="muted small"> · {t('mer.tripleBurner')}</span>}
        </dd>
        <dt>{t('mer.hour')}</dt>
        <dd>
          {pick(m.branch)} {slotLabel(m)}
        </dd>
        <dt>{t('mer.group')}</dt>
        <dd>
          {t(`mer.group.${m.group}` as MessageKey)} · {t(`mer.flow.${m.group}` as MessageKey)}
        </dd>
      </dl>
      <h3>{t('lm.route')}</h3>
      <p className="sword-card__route">{pick(m.route)}</p>
      <h3>{t('lm.keyPoints')}</h3>
      <ol className="key-points">
        {m.pointIds.map((id) => {
          const p = getAcupoint(id)
          return (
            <li key={id}>
              <strong>{shortName(pick(p.name))}</strong> <span className="key-points__code">{p.code}</span>
              {p.effect && <span className="key-points__effect">{pick(p.effect)}</span>}
            </li>
          )
        })}
      </ol>
      {m.swordId && (
        <button type="button" className="btn" onClick={() => onSword(m.swordId as string)}>
          {t('mer.toSword')}
        </button>
      )}
    </section>
  )
}

/** Spec §5 and §8.4: the twelve primary channels and their organs, with four quick filters. */
export function Meridians({ initialId, onSword, onAtlas, onClock, onBack, settings, onCardFinish, hour }: MeridiansProps) {
  const { t, pick } = useI18n()
  const [clockHour] = useState(() => new Date().getHours())
  const now = meridianAtHour(hour ?? clockHour)
  const [selected, setSelected] = useState<Meridian>(() => meridianFromArg(initialId) ?? now)
  const [filter, setFilter] = useState<Filter>('all')
  const hasWebGL = useMemo(() => supportsWebGL(), [])
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const [has3DFailed, set3DFailed] = useState(false)

  const flow = useRef<BreathFlowHandle>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const onBreath = useCallback((b: GuidedBreath | null) => flow.current?.breathe(b), [])
  const finishCard = useCallback((breaths: number) => onCardFinish(selected.id, breaths), [onCardFinish, selected.id])
  const guide = useCardGuide(selected, settings, onBreath, finishCard)
  const isGuiding = guide.status === 'running' || guide.status === 'paused'

  const choose = (m: Meridian): void => {
    if (isGuiding) guide.cancel()
    setSelected(m)
  }

  const startCard = (): void => {
    guide.start()
    stageRef.current?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const shown = useMemo(() => (filter === 'all' ? MERIDIANS : MERIDIANS.filter((m) => m.group === filter)), [filter])
  const shownIds = useMemo(() => shown.map((m) => m.id), [shown])

  const pickFilter = (f: Filter): void => {
    setFilter(f)
    if (f !== 'all' && selected.group !== f) choose(MERIDIANS.find((m) => m.group === f) ?? selected)
  }

  return (
    <main className="page meridians">
      <ScreenHeader title={t('mer.title')} onBack={onBack} />
      <p className="learn__intro">{t('mer.intro')}</p>

      <div className="meridian-filters" role="group" aria-label={t('mer.filter')}>
        {FILTERS.map((f) => (
          <button key={f} type="button" className="filter-chip" aria-pressed={filter === f} onClick={() => pickFilter(f)}>
            {t(`mer.group.${f}` as MessageKey)}
          </button>
        ))}
      </div>

      <div className="liumai__stage meridians__stage" ref={stageRef}>
        {hasWebGL && !has3DFailed ? (
          <Suspense fallback={<div className="meridians-3d-wrap" />}>
            <div className="meridians-3d-wrap">
              <Meridians3D
                ref={flow}
                visibleIds={shownIds}
                selectedId={selected.id}
                reducedMotion={reducedMotion}
                onUnsupported={() => set3DFailed(true)}
              />
              <p className="view3d-hint">{t('practice.view3d.hint')}</p>
            </div>
          </Suspense>
        ) : (
          !isGuiding && <p className="muted small meridians__no3d">{t('mer.no3d')}</p>
        )}
        {isGuiding && <BreathCardLive m={selected} moment={guide.moment} onStop={guide.stop} />}
        <p className="liumai__legend muted small">{t('mer.legend')}</p>
      </div>

      <div className={shown.length > 3 ? 'sword-chips sword-chips--twelve' : 'sword-chips'} role="group" aria-label={t('mer.pick')}>
        {shown.map((m) => (
          <button
            key={m.id}
            type="button"
            className="sword-chip"
            style={{ '--sword': m.color } as CSSProperties}
            aria-pressed={m.id === selected.id}
            onClick={() => choose(m)}
          >
            <span className="sword-chip__name">{pick(m.organName)}</span>
            <span className="sword-chip__finger">
              {pick(m.branch)}
              {m.id === now.id && ` · ${t('mer.now')}`}
            </span>
          </button>
        ))}
      </div>

      <BreathCard m={selected} status={guide.status} moment={guide.moment} onStart={startCard} />

      <MeridianCard m={selected} isNow={selected.id === now.id} onSword={onSword} />

      <nav className="meridians__links">
        <button type="button" className="link-button" onClick={() => onClock(selected.id)}>
          {t('nav.clock')} →
        </button>
        <button type="button" className="link-button" onClick={onAtlas}>
          {t('nav.atlas')} →
        </button>
      </nav>
      <p className="muted small liumai__note">{t('mer.note')}</p>
      <ResearchLink claimId="zangfu" />
    </main>
  )
}
