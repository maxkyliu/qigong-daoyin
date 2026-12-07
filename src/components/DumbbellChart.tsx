import { yTicks } from '../lib/chartScale'

/**
 * Before → after per session, oldest to newest: a hollow amber dot (before practice)
 * joined to a filled jade dot (after). Shape as well as colour tells them apart.
 * Colours validated for the dark surface (dataviz validator: all checks pass).
 */

export interface DumbbellPoint {
  readonly id: string
  /** Short x label, e.g. "12/7". */
  readonly label: string
  readonly before: number
  readonly after: number
}

interface DumbbellChartProps {
  title: string
  unit: string
  points: readonly DumbbellPoint[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const W = 320
const H = 150
const PAD = { top: 14, right: 34, bottom: 22, left: 34 }
export function DumbbellChart({ title, unit, points, selectedId, onSelect }: DumbbellChartProps) {
  const ticks = yTicks(points.flatMap((p) => [p.before, p.after]))
  const lo = ticks[0]
  const hi = ticks[ticks.length - 1]
  const y = (v: number): number => PAD.top + ((hi - v) / (hi - lo)) * (H - PAD.top - PAD.bottom)
  const colW = (W - PAD.left - PAD.right) / Math.max(points.length, 1)
  const x = (i: number): number => PAD.left + colW * (i + 0.5)
  const last = points[points.length - 1]
  const summary = points.map((p) => `${p.label} ${p.before}→${p.after}`).join('，')

  return (
    <figure className="dumbbell">
      <figcaption>
        {title} <span className="dumbbell__unit">({unit})</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${summary}`}>
        {ticks.map((v) => (
          <g key={v} className="dumbbell__grid">
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} />
            <text x={PAD.left - 6} y={y(v) + 3} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {points.map((p, i) => (
          <g
            key={p.id}
            className={p.id === selectedId ? 'dumbbell__col dumbbell__col--on' : 'dumbbell__col'}
            onClick={() => onSelect(p.id)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onSelect(p.id)}
          >
            {/* hit target bigger than the marks */}
            <rect className="dumbbell__hit" x={x(i) - colW / 2} y={PAD.top} width={colW} height={H - PAD.top - PAD.bottom} />
            <line className="dumbbell__link" x1={x(i)} x2={x(i)} y1={y(p.before)} y2={y(p.after)} />
            <circle className="dumbbell__before" cx={x(i)} cy={y(p.before)} r="5" />
            <circle className="dumbbell__after" cx={x(i)} cy={y(p.after)} r="5" />
          </g>
        ))}
        {last && (
          <text className="dumbbell__value" x={x(points.length - 1) + 9} y={y(last.after) + 4}>
            {last.after}
          </text>
        )}
        {points.length > 0 && (
          <>
            <text className="dumbbell__x" x={x(0)} y={H - 6} textAnchor="middle">
              {points[0].label}
            </text>
            {points.length > 1 && (
              <text className="dumbbell__x" x={x(points.length - 1)} y={H - 6} textAnchor="middle">
                {last.label}
              </text>
            )}
          </>
        )}
      </svg>
    </figure>
  )
}
