import { lazy, Suspense, useMemo, useState, type CSSProperties } from 'react'
import { FIGURE_VIEWBOX, placeLabel, shortName } from '../components/figureLabels'
import { ArmFigure } from '../components/figures/ArmFigure'
import { ScreenHeader } from '../components/ScreenHeader'
import { getAcupoint, pointIn } from '../data/acupoints'
import { armPath, findSword, fromFingertip, swordRoutineId, SWORDS, type Sword } from '../data/liumai'
import { NERVES, SWORD_NERVES } from '../data/nerves'
import { smoothPath, type Point } from '../engine/geometry'
import { useI18n } from '../i18n/I18nProvider'
import { prefersReducedMotion, supportsWebGL } from '../lib/device'

// three.js loads only when the 3D view opens
const Arm3D = lazy(() => import('../components/Arm3D'))

const RAY_LENGTH = 46

interface LiuMaiProps {
  /** Opens the table of all pathways and key points. */
  onAtlas?: () => void
  /** Sword to show first (from the URL); unknown ids show 少商. */
  initialId?: string
  onBack: () => void
  onPractice: (routineId: string) => void
}

const at = (ids: readonly string[]): Point[] => ids.map((id) => pointIn(id, 'arm'))

/** A beam leaving the fingertip in the direction the arm path arrives. */
function rayEnd(sword: Sword): Point {
  const pts = at(armPath(sword))
  const tip = pts[pts.length - 1]
  const prev = pts[pts.length - 2]
  const dx = tip.x - prev.x
  const dy = tip.y - prev.y
  const len = Math.hypot(dx, dy) || 1
  return { x: tip.x + (dx / len) * RAY_LENGTH, y: tip.y + (dy / len) * RAY_LENGTH }
}

/** Spec §5.3: the nerves the selected channel is linked to light up; the rest stay faint. */
function NerveLayer({ selected }: { selected: Sword }) {
  const { pick } = useI18n()
  const linked = new Set(SWORD_NERVES[selected.id] ?? [])
  return (
    <g className="nerves" data-testid="nerves">
      {NERVES.map((n) => {
        const isOn = linked.has(n.id)
        return (
          <g key={n.id} className={isOn ? 'nerve nerve--on' : 'nerve'}>
            {n.segments.map((seg, i) => (
              <path key={i} className={seg.isBack ? 'nerve__line nerve__line--back' : 'nerve__line'} d={smoothPath(seg.points)} />
            ))}
            {isOn && (
              <text className="nerve__label" x={n.labelAt.x} y={n.labelAt.y} textAnchor="middle">
                {pick(n.name)}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

function ChannelFigure({
  selected,
  showNerves,
  onSelect,
}: {
  selected: Sword
  showNerves: boolean
  onSelect: (s: Sword) => void
}) {
  const { pick } = useI18n()
  const tip = pointIn(selected.pointId, 'arm')
  const ray = rayEnd(selected)

  return (
    <svg className="arm-figure" viewBox={FIGURE_VIEWBOX.arm} role="img" aria-hidden="true">
      <defs>
        <filter id="lm-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ArmFigure />
      {SWORDS.map((s) => (
        <path
          key={s.id}
          className={`lm-channel${s.isYang ? ' lm-channel--yang' : ''}`}
          d={smoothPath(at(s.pathway))}
        />
      ))}
      {/* traced from the fingertip back along the whole route (§5.3 "自指尖逆流沿手臂向上") */}
      <g key={selected.id} style={{ color: selected.color }} filter="url(#lm-glow)">
        <path
          className={`lm-trace${selected.isYang ? ' lm-trace--yang' : ''}`}
          d={smoothPath(at(fromFingertip(selected)))}
          pathLength={1}
        />
        <line className="lm-ray" x1={tip.x} y1={tip.y} x2={ray.x} y2={ray.y} />
      </g>
      {showNerves && <NerveLayer selected={selected} />}
      <g key={`k-${selected.id}`} className="lm-keypoints" style={{ color: selected.color }}>
        {selected.keyPoints.map((id) => {
          const p = pointIn(id, 'arm')
          const { dx, dy, anchor } = placeLabel(id, 'arm')
          return (
            <g key={id}>
              <circle className="lm-key" cx={p.x} cy={p.y} r="2.6" />
              <text className="acupoint-label" x={p.x + dx} y={p.y + dy} textAnchor={anchor}>
                {shortName(pick(getAcupoint(id).name))}
              </text>
            </g>
          )
        })}
      </g>
      {SWORDS.map((s) => {
        const p = pointIn(s.pointId, 'arm')
        const isOn = s.id === selected.id
        return (
          <circle
            key={`tip-${s.id}`}
            className={isOn ? 'lm-tip lm-tip--on' : 'lm-tip'}
            style={{ color: s.color }}
            cx={p.x}
            cy={p.y}
            r={isOn ? 4.6 : 3.4}
            onClick={() => onSelect(s)}
          />
        )
      })}
    </svg>
  )
}

export function LiuMai({ initialId, onAtlas, onBack, onPractice }: LiuMaiProps) {
  const { t, pick } = useI18n()
  const [sword, setSword] = useState<Sword>(() => findSword(initialId))
  const [showNerves, setShowNerves] = useState(false)
  const hasWebGL = useMemo(() => supportsWebGL(), [])
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const [is3D, set3D] = useState(false)
  const [has3DFailed, set3DFailed] = useState(false)
  const can3D = hasWebGL && !has3DFailed
  const point = getAcupoint(sword.pointId)

  return (
    <main className="page liumai">
      <ScreenHeader title={t('lm.title')} onBack={onBack} />
      <p className="learn__intro">{t('lm.intro')}</p>

      <div className="liumai__stage">
        {can3D && (
          <button
            type="button"
            className={is3D ? 'view-toggle view-toggle--on' : 'view-toggle'}
            aria-pressed={is3D}
            onClick={() => set3D((on) => !on)}
          >
            {t(is3D ? 'practice.view3d.flat' : 'lm.view3d')}
          </button>
        )}
        {is3D ? (
          <Suspense fallback={<ChannelFigure selected={sword} showNerves={false} onSelect={setSword} />}>
            <div className="arm-3d-wrap">
              <Arm3D
                selectedId={sword.id}
                reducedMotion={reducedMotion}
                onUnsupported={() => {
                  set3DFailed(true)
                  set3D(false)
                }}
              />
              <p className="view3d-hint">{t('practice.view3d.hint')}</p>
            </div>
          </Suspense>
        ) : (
          <ChannelFigure selected={sword} showNerves={showNerves} onSelect={setSword} />
        )}
        <p className="liumai__legend muted small">{t(is3D ? 'lm.legend3d' : 'lm.legend')}</p>
        {!is3D && (
        <button
          type="button"
          className={showNerves ? 'nerve-toggle nerve-toggle--on' : 'nerve-toggle'}
          aria-pressed={showNerves}
          onClick={() => setShowNerves((on) => !on)}
        >
          {t('lm.nerves.toggle')}
        </button>
        )}
        {showNerves && !is3D && <p className="muted small liumai__legend">{t('lm.nerves.note')}</p>}
      </div>

      <div className="sword-chips" role="group" aria-label={t('lm.pick')}>
        {SWORDS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="sword-chip"
            style={{ '--sword': s.color } as CSSProperties}
            aria-pressed={s.id === sword.id}
            onClick={() => setSword(s)}
          >
            <span className="sword-chip__name">{pick(s.name)}</span>
            <span className="sword-chip__finger">{pick(s.finger)}</span>
          </button>
        ))}
      </div>

      <section className="sword-card" style={{ '--sword': sword.color } as CSSProperties} aria-live="polite">
        <h2>{pick(sword.name)}</h2>
        <dl>
          <dt>{t('lm.meridian')}</dt>
          <dd>
            {pick(sword.meridian)}
            <span className="muted small"> · {t(sword.isYang ? 'lm.yang' : 'lm.yin')}</span>
          </dd>
          <dt>{t('lm.point')}</dt>
          <dd>
            {pick(point.name)} ({point.code})
          </dd>
          <dt>{t('lm.nerve')}</dt>
          <dd>{pick(sword.nerve)}</dd>
          <dt>{t('lm.effect')}</dt>
          <dd>{pick(sword.effect)}</dd>
        </dl>
        <h3>{t('lm.route')}</h3>
        <p className="sword-card__route">{pick(sword.route)}</p>
        <h3>{t('lm.keyPoints')}</h3>
        <ol className="key-points">
          {sword.keyPoints.map((id) => {
            const p = getAcupoint(id)
            return (
              <li key={id}>
                <strong>{shortName(pick(p.name))}</strong> <span className="key-points__code">{p.code}</span>
                {p.effect && <span className="key-points__effect">{pick(p.effect)}</span>}
              </li>
            )
          })}
        </ol>
        <button type="button" className="btn btn--primary" onClick={() => onPractice(swordRoutineId(sword))}>
          {t('lm.practice')}
        </button>
        <p className="muted small">{t('lm.practice.hint')}</p>
      </section>

      {onAtlas && (
        <button type="button" className="link-button liumai__atlas" onClick={onAtlas}>
          {t('nav.atlas')} →
        </button>
      )}
      <p className="muted small liumai__note">{t('lm.note')}</p>
    </main>
  )
}
