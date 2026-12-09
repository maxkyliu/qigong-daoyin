import { ResearchLink } from '../components/ResearchLink'
import { useId, useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/zh-Hant'
import { landing, nailPressure } from '../lib/bodyPhysics'

interface QinggongProps {
  onBack: () => void
}

const DEFAULT_MASS = 60
const NAIL_STEPS = [1, 3, 10, 30, 100, 200, 400, 700, 1000] as const
const DEFAULT_NAIL_STEP = 7

/** Stopping distances (m) for three ways of landing, from the same drop. */
const LANDING_PRESETS = [
  { id: 'stiff', stop: 0.05 },
  { id: 'bend', stop: 0.3 },
  { id: 'roll', stop: 0.6 },
] as const
type LandingPreset = (typeof LANDING_PRESETS)[number]['id']

const COMPARE_ROWS = ['aim', 'breath', 'body', 'science', 'care'] as const

const fmt = (n: number, digits = 1): string => n.toFixed(digits)

/** Hard and soft qigong side by side (spec §6.4). */
function HardSoft() {
  const { t } = useI18n()
  return (
    <section className="physics-card" aria-labelledby="hs-title">
      <h2 id="hs-title">{t('qg.hs.title')}</h2>
      <p>{t('qg.hs.intro')}</p>
      <table className="physics-compare">
        <thead>
          <tr>
            <th scope="col">{t('qg.hs.aspect')}</th>
            <th scope="col" className="physics-compare__hard">
              {t('qg.hs.hard')}
            </th>
            <th scope="col" className="physics-compare__soft">
              {t('qg.hs.soft')}
            </th>
          </tr>
        </thead>
        <tbody>
          {COMPARE_ROWS.map((row) => (
            <tr key={row}>
              <th scope="row">{t(`qg.hs.${row}` as MessageKey)}</th>
              <td>{t(`qg.hs.${row}.hard` as MessageKey)}</td>
              <td>{t(`qg.hs.${row}.soft` as MessageKey)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ResearchLink claimId="breath-hold-strain" />
    </section>
  )
}

const NAIL_BED_W = 300
const NAIL_BED_H = 96

/** 釘床: the same weight spread over more nails presses less on each one. */
function NailBed() {
  const { t } = useI18n()
  const sliderId = useId()
  const [step, setStep] = useState(DEFAULT_NAIL_STEP)
  const nails = NAIL_STEPS[step]
  const load = nailPressure(DEFAULT_MASS, nails)
  const drawn = Math.min(nails, 60)
  const gap = NAIL_BED_W / (drawn + 1)
  // the arrow on each nail shrinks as the load is shared
  const arrow = Math.max(4, Math.min(40, 40 * Math.sqrt(1 / nails) * 2))
  return (
    <section className="physics-card" aria-labelledby="nail-title">
      <h2 id="nail-title">{t('qg.nail.title')}</h2>
      <p>{t('qg.nail.intro')}</p>
      <svg className="physics-figure" viewBox={`0 0 ${NAIL_BED_W} ${NAIL_BED_H}`} role="img" aria-label={t('qg.nail.figure', { n: nails })}>
        <rect x="10" y="12" width={NAIL_BED_W - 20} height="14" rx="7" className="physics-figure__body" />
        {Array.from({ length: drawn }, (_, i) => {
          const x = gap * (i + 1)
          return (
            <g key={i}>
              <line x1={x} y1={30} x2={x} y2={30 + arrow} className={load.isSafe ? 'physics-figure__arrow' : 'physics-figure__arrow is-danger'} />
              <path d={`M${x - 3} 84 L${x} 66 L${x + 3} 84 Z`} className="physics-figure__nail" />
            </g>
          )
        })}
        <rect x="0" y="84" width={NAIL_BED_W} height="10" className="physics-figure__ground" />
      </svg>
      <label className="physics-slider" htmlFor={sliderId}>
        <span>{t('qg.nail.count', { n: nails })}</span>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={NAIL_STEPS.length - 1}
          step={1}
          value={step}
          aria-valuetext={t('qg.nail.count', { n: nails })}
          onChange={(e) => setStep(Number(e.target.value))}
        />
      </label>
      <p className={load.isSafe ? 'physics-result' : 'physics-result is-danger'} aria-live="polite">
        {t('qg.nail.each', { n: fmt(load.newtonsEach, load.newtonsEach < 10 ? 2 : 0) })}
        {' — '}
        {t(load.isSafe ? 'qg.nail.safe' : 'qg.nail.danger')}
      </p>
      <p className="muted small">{t('qg.nail.note')}</p>
    </section>
  )
}

const FIG_W = 300
const FIG_H = 190
const GROUND_Y = 176
/** Standing hip height in the figure, px; 1 m of sink is drawn as this many px. */
const HIP_Y = 96
const PX_PER_M = 100
const MAX_ARROW = 150

/** A side-on stick figure at the bottom of the landing, hips sunk by `stop` metres. */
function LandingFigure({ stop, bodyWeights }: { stop: number; bodyWeights: number }) {
  const sink = stop * PX_PER_M * 0.9
  const hipY = HIP_Y + sink
  const kneeY = (hipY + GROUND_Y) / 2
  // the knee juts forward as the hips sink
  const kneeX = 112 + sink * 0.9
  const lean = sink * 0.35
  const arrow = Math.min(MAX_ARROW, 12 * bodyWeights)
  return (
    <svg className="physics-figure" viewBox={`0 0 ${FIG_W} ${FIG_H}`} role="img" aria-hidden="true">
      <rect x="0" y={GROUND_Y} width={FIG_W} height="8" className="physics-figure__ground" />
      <g className="physics-figure__person">
        <circle cx={100 + lean} cy={hipY - 66} r="12" />
        <line x1={100} y1={hipY} x2={100 + lean} y2={hipY - 52} />
        <line x1={100 + lean * 0.8} y1={hipY - 42} x2={128 + lean} y2={hipY - 20} />
        <line x1={100} y1={hipY} x2={kneeX} y2={kneeY} />
        <line x1={kneeX} y1={kneeY} x2={98} y2={GROUND_Y} />
        <line x1={98} y1={GROUND_Y} x2={116} y2={GROUND_Y} />
      </g>
      <line x1={210} y1={GROUND_Y} x2={210} y2={GROUND_Y - arrow} className="physics-figure__force" markerEnd="url(#qg-arrow)" />
      <defs>
        <marker id="qg-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" className="physics-figure__force-head" />
        </marker>
      </defs>
      <text x={222} y={GROUND_Y - Math.min(arrow, MAX_ARROW) / 2} className="physics-figure__label">
        {fmt(bodyWeights)}×
      </text>
    </svg>
  )
}

/** 輕功: landing softly is about sinking further, so the ground stops you more gently. */
function Landing() {
  const { t } = useI18n()
  const dropId = useId()
  const stopId = useId()
  const [drop, setDrop] = useState(0.6)
  const [stop, setStop] = useState(0.05)
  const result = landing(DEFAULT_MASS, drop, stop)
  const preset = LANDING_PRESETS.find((p) => p.stop === stop)?.id

  const choose = (id: LandingPreset): void => setStop(LANDING_PRESETS.find((p) => p.id === id)!.stop)

  return (
    <section className="physics-card" aria-labelledby="land-title">
      <h2 id="land-title">{t('qg.land.title')}</h2>
      <p>{t('qg.land.intro')}</p>
      <div className="physics-presets" role="group" aria-label={t('qg.land.presets')}>
        {LANDING_PRESETS.map((p) => (
          <button key={p.id} type="button" className={preset === p.id ? "chip chip--on" : "chip"} aria-pressed={preset === p.id} onClick={() => choose(p.id)}>
            {t(`qg.land.${p.id}` as MessageKey)}
          </button>
        ))}
      </div>
      <LandingFigure stop={stop} bodyWeights={result.bodyWeights} />
      <label className="physics-slider" htmlFor={dropId}>
        <span>{t('qg.land.drop', { m: fmt(drop) })}</span>
        <input id={dropId} type="range" min={0.2} max={1.5} step={0.1} value={drop} onChange={(e) => setDrop(Number(e.target.value))} />
      </label>
      <label className="physics-slider" htmlFor={stopId}>
        <span>{t('qg.land.stop', { cm: Math.round(stop * 100) })}</span>
        <input id={stopId} type="range" min={0.05} max={0.6} step={0.05} value={stop} onChange={(e) => setStop(Math.round(Number(e.target.value) * 100) / 100)} />
      </label>
      <dl className="physics-numbers" aria-live="polite">
        <div>
          <dt>{t('qg.land.speed')}</dt>
          <dd>{fmt(result.speed)} m/s</dd>
        </div>
        <div>
          <dt>{t('qg.land.time')}</dt>
          <dd>{Math.round(result.stopSeconds * 1000)} ms</dd>
        </div>
        <div>
          <dt>{t('qg.land.force')}</dt>
          <dd className={result.bodyWeights > 6 ? 'is-danger' : undefined}>{t('qg.land.weights', { n: fmt(result.bodyWeights) })}</dd>
        </div>
      </dl>
      <p className="muted small">{t('qg.land.formula')}</p>
      <ResearchLink claimId="soft-landing" />
      <h3>{t('qg.land.parkour')}</h3>
      <p>{t('qg.land.parkour.text')}</p>
      <ul className="physics-list">
        <li>{t('qg.land.point.legs')}</li>
        <li>{t('qg.land.point.core')}</li>
        <li>{t('qg.land.point.breath')}</li>
      </ul>
    </section>
  )
}

/** Spec §6.4: hard and soft qigong, and the mechanics behind 輕功's light landings. */
export function Qinggong({ onBack }: QinggongProps) {
  const { t } = useI18n()
  return (
    <main className="page physics">
      <ScreenHeader title={t('qg.title')} onBack={onBack} />
      <p className="learn__intro">{t('qg.intro')}</p>
      <HardSoft />
      <NailBed />
      <Landing />
      <p className="physics-safety">{t('qg.safety')}</p>
    </main>
  )
}
