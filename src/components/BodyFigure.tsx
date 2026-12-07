import type { ReactNode } from 'react'
import { FRONT_MIDLINE, getAcupoint, mirrorPoint, PALATE, pointIn } from '../data/acupoints'
import type { BodyView } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'
import { FIGURE_VIEWBOX, placeLabel, shortName } from './figureLabels'
import { FrontFigure } from './figures/FrontFigure'
import { ArmFigure } from './figures/ArmFigure'
import { SideFigure } from './figures/SideFigure'


// 搭鵲橋 drawing in the side-view head (mouth around x 160–194, y 90–107)
const PALATE_ARC = 'M162 94 Q172 89 185 93'
const TONGUE_REST = 'M157 105 Q170 101 183 102.5'
const TONGUE_UP = `M157 105 Q167 101 ${PALATE.x} ${PALATE.y + 1}`
const BRIDGE_LINK = `M188 91 Q${PALATE.x} 90 ${PALATE.x} ${PALATE.y} Q${PALATE.x} 104 184 107`

interface BodyFigureProps {
  view: BodyView
  viewBox?: string
  /** Key acupoints to label. */
  labelIds: readonly string[]
  /** Every acupoint drawn as a dot. */
  dotIds: readonly string[]
  /** Points that also get a dot on the other side of the body (front view). */
  mirrorIds?: ReadonlySet<string>
  isBridgeActive: boolean
  isGroundingActive: boolean
  /** The animated flow layer, drawn above the body. */
  children?: ReactNode
}

export function BodyFigure({
  view,
  viewBox,
  labelIds,
  dotIds,
  mirrorIds,
  isBridgeActive,
  isGroundingActive,
  children,
}: BodyFigureProps) {
  const { pick } = useI18n()
  const isBody = view !== 'arm'
  const dantian = isBody ? pointIn('dantian', view) : null
  const feet = !isBody
    ? []
    : view === 'side'
      ? [pointIn('yongquan', 'side')]
      : [pointIn('yongquan', 'front'), mirrorPoint(pointIn('yongquan', 'front'))]

  return (
    <svg className={`body-figure body-figure--${view}`} viewBox={viewBox ?? FIGURE_VIEWBOX[view]} role="img" aria-hidden="true">
      <defs>
        <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1d2240" />
          <stop offset="0.55" stopColor="#262c52" />
          <stop offset="1" stopColor="#1a1f3b" />
        </linearGradient>
        <linearGradient id="skin-front" gradientUnits="userSpaceOnUse" x1="150" y1="0" x2="215" y2="0">
          <stop offset="0" stopColor="#272d54" />
          <stop offset="1" stopColor="#1b203d" />
        </linearGradient>
        <radialGradient id="dantian-glow">
          <stop offset="0" stopColor="#f6c453" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f6c453" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ground-glow">
          <stop offset="0" stopColor="#3dd6b0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#3dd6b0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="aura-glow">
          <stop offset="0" stopColor="#f6c453" stopOpacity="0" />
          <stop offset="0.55" stopColor="#f6c453" stopOpacity="0.08" />
          <stop offset="0.85" stopColor="#3dd6b0" stopOpacity="0.16" />
          <stop offset="1" stopColor="#7d8cff" stopOpacity="0" />
        </radialGradient>
        <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {view === 'side' ? <SideFigure /> : view === 'front' ? <FrontFigure /> : <ArmFigure />}

      {dantian && <circle cx={dantian.x} cy={dantian.y} r="34" fill="url(#dantian-glow)" className="dantian-breath" />}

      {isGroundingActive && feet.length > 0 && (
        <g className="grounding">
          {feet.map((f) => (
            <ellipse key={f.x} cx={f.x} cy={f.y} rx={view === 'side' ? 40 : 26} ry="10" fill="url(#ground-glow)" />
          ))}
        </g>
      )}

      {view === 'side' && (
        <g className={isBridgeActive ? 'bridge bridge--on' : 'bridge'} data-testid="bridge">
          {/* head cross-section: hard palate, tongue resting low or lifted to the palate */}
          <path className="bridge__palate" d={PALATE_ARC} />
          <path className="bridge__tongue bridge__tongue--rest" d={TONGUE_REST} />
          <path className="bridge__tongue bridge__tongue--up" d={TONGUE_UP} />
          {/* Du (ends at the upper lip) joined to Ren (starts below the lower lip) through the palate */}
          <path className="bridge__link" d={BRIDGE_LINK} filter="url(#soft-glow)" />
          <circle cx={PALATE.x} cy={PALATE.y} r="3.2" />
        </g>
      )}

      {dotIds.flatMap((id) => {
        const p = pointIn(id, view)
        const r = getAcupoint(id).key ? 2.4 : 1.6
        const dot = <circle key={id} className="acupoint" cx={p.x} cy={p.y} r={r} />
        if (!mirrorIds?.has(id) || p.x === FRONT_MIDLINE) return [dot]
        const m = mirrorPoint(p)
        return [dot, <circle key={`${id}~m`} className="acupoint" cx={m.x} cy={m.y} r={r} />]
      })}

      {children}

      {labelIds.map((id) => {
        const p = pointIn(id, view)
        const { dx, dy, anchor } = placeLabel(id, view)
        return (
          <text key={id} className="acupoint-label" x={p.x + dx} y={p.y + dy} textAnchor={anchor}>
            {shortName(pick(getAcupoint(id).name))}
          </text>
        )
      })}
    </svg>
  )
}
