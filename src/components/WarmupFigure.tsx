import { WARMUP, type WarmupMove } from '../data/yijinjing'
import type { HalfBreath } from '../lib/breathRun'
import { alongSpine, figurePose, FIGURE_H, FIGURE_W, GROUND_Y, type Pt } from '../lib/warmupPose'

interface WarmupFigureProps {
  move: WarmupMove['id']
  /** 0 (ready) … 1 (full move). */
  amount: number
  /** How far in the arms are, trailing the body a little; defaults to `amount`. */
  arms?: number
  side?: 1 | -1
  /** While a breath runs: the light climbs the spine on the inhale and sinks on the exhale. */
  breath?: HalfBreath
  /** 0..1 through the breath. */
  progress?: number
  /** The move's name, for screen readers; leave out for a decorative thumbnail. */
  label?: string
  className?: string
}

const line = (a: Pt, b: Pt): { x1: number; y1: number; x2: number; y2: number } => ({ x1: a.x, y1: a.y, x2: b.x, y2: b.y })
const path = (pts: readonly Pt[]): string => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

/** Spec §6.2: a figure doing each 易筋經 move, eased in and out with the breath. */
export function WarmupFigure({ move, amount, arms, side = 1, breath, progress = 0, label, className }: WarmupFigureProps) {
  // each move goes in on one breath and back on the other, so the lungs fill with the move or against it
  const goesInOnInhale = WARMUP.find((m) => m.id === move)?.into === 'inhale'
  const pose = figurePose(move, amount, side, { arms, fullness: goesInOnInhale ? amount : 1 - amount })
  const arm = (i: 0 | 1) => (
    <g key={i} className={pose.isBehind[i] ? 'wu-fig__limb is-behind' : 'wu-fig__limb'}>
      <line {...line(pose.shoulders[i], pose.elbows[i])} />
      <line {...line(pose.elbows[i], pose.hands[i])} />
      <circle cx={pose.hands[i].x} cy={pose.hands[i].y} r={4.5} className="wu-fig__hand" />
    </g>
  )
  const behind = ([0, 1] as const).filter((i) => pose.isBehind[i])
  const front = ([0, 1] as const).filter((i) => !pose.isBehind[i])
  const qi = breath ? alongSpine(pose.spine, breath === 'inhale' ? progress : 1 - progress) : null
  const eyes = pose.view === 'front'
  return (
    <svg
      className={`wu-fig${className ? ` ${className}` : ''}`}
      viewBox={`0 0 ${FIGURE_W} ${FIGURE_H}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-move={move}
      data-side={side}
    >
      <ellipse cx={FIGURE_W / 2} cy={GROUND_Y + 2} rx={62} ry={6} className="wu-fig__ground" />
      {behind.map(arm)}
      {([0, 1] as const).map((i) => (
        <g key={`leg${i}`} className={pose.view === 'side' && i === 0 ? 'wu-fig__limb is-behind' : 'wu-fig__limb'}>
          <line {...line(pose.hips[i], pose.knees[i])} />
          <line {...line(pose.knees[i], pose.feet[i])} />
        </g>
      ))}
      <path d={path(pose.spine)} className="wu-fig__torso" />
      <path d={path(pose.spine)} className="wu-fig__spine" />
      {pose.view === 'front' && <line {...line(pose.shoulders[0], pose.shoulders[1])} className="wu-fig__shoulders" />}
      <circle cx={pose.head.x} cy={pose.head.y} r={pose.headR} className="wu-fig__head" />
      {eyes ? (
        <g className="wu-fig__face">
          <circle cx={pose.head.x - 4.5 + pose.face.x} cy={pose.head.y - 1 + pose.face.y} r={1.6} />
          <circle cx={pose.head.x + 4.5 + pose.face.x} cy={pose.head.y - 1 + pose.face.y} r={1.6} />
        </g>
      ) : (
        <circle cx={pose.head.x + pose.face.x} cy={pose.head.y + pose.face.y} r={1.8} className="wu-fig__face" />
      )}
      {front.map(arm)}
      {qi && <circle cx={qi.x} cy={qi.y} r={7} className={`wu-fig__qi wu-fig__qi--${breath}`} />}
    </svg>
  )
}
