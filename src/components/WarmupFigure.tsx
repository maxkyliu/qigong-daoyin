import { WARMUP, type WarmupMove } from '../data/yijinjing'
import type { HalfBreath } from '../lib/breathRun'
import { alongSpine, figurePose, FIGURE_H, FIGURE_W, GROUND_Y, type FigurePose, type Pt } from '../lib/warmupPose'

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

/*
 * Line-art style: plump white shapes with one bold outline round the whole body. Each part
 * is drawn twice, first as a dark shape a little larger, then in white on top, so where
 * parts overlap the outlines merge into one silhouette. The head and the front arms get
 * their own outline, so they still read over the body.
 */
const OUTLINE = 3.2
const LEG_W = 27
const ARM_W = 16
const TORSO_W = 56
const BELLY_R = 37
const HAND_R = 8.5
const BUN_R = 7
/** Room round the figure for the outline, the paws overhead and the ground line. */
const PAD = 16

type Shape =
  | { readonly kind: 'line'; readonly pts: readonly Pt[]; readonly w: number }
  | { readonly kind: 'dot'; readonly c: Pt; readonly r: number }

const path = (pts: readonly Pt[]): string => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

function Inked({ shapes, className }: { shapes: readonly Shape[]; className?: string }) {
  const layer = (grow: number, cls: string) => (
    <g className={cls}>
      {shapes.map((s, i) =>
        s.kind === 'line' ? (
          <path key={i} d={path(s.pts)} strokeWidth={s.w + 2 * grow} />
        ) : (
          <circle key={i} cx={s.c.x} cy={s.c.y} r={s.r + grow} />
        ),
      )}
    </g>
  )
  return (
    <g className={className}>
      {layer(OUTLINE, 'wu-fig__ink')}
      {layer(0, 'wu-fig__fill')}
    </g>
  )
}

const armShapes = (pose: FigurePose, i: 0 | 1): Shape[] => [
  { kind: 'line', pts: [pose.shoulders[i], pose.elbows[i], pose.hands[i]], w: ARM_W },
  { kind: 'dot', c: pose.hands[i], r: HAND_R },
]

/** The topknot sits on the crown, along the line from the neck through the head. */
function bun(pose: FigurePose): Pt {
  const neck = pose.spine[pose.spine.length - 1]
  const dx = pose.head.x - neck.x
  const dy = pose.head.y - neck.y
  const len = Math.hypot(dx, dy) || 1
  const reach = pose.headR + BUN_R * 0.55
  return { x: pose.head.x + (dx / len) * reach, y: pose.head.y + (dy / len) * reach }
}

function bodyShapes(pose: FigurePose): Shape[] {
  const legs = ([0, 1] as const).map((i): Shape => ({ kind: 'line', pts: [pose.hips[i], pose.knees[i], pose.feet[i]], w: LEG_W }))
  return [
    ...legs,
    { kind: 'line', pts: pose.spine, w: TORSO_W },
    { kind: 'dot', c: alongSpine(pose.spine, 0.2), r: BELLY_R },
  ]
}

/** The head keeps its own outline over the body, so it reads even when the body folds. */
const headShapes = (pose: FigurePose): Shape[] => [
  { kind: 'dot', c: bun(pose), r: BUN_R },
  { kind: 'dot', c: pose.head, r: pose.headR },
]

function Face({ pose }: { pose: FigurePose }) {
  const { head, face } = pose
  if (pose.view === 'side') {
    const eye = { x: head.x + face.x * 1.6, y: head.y + face.y * 1.6 - 2 }
    return (
      <g className="wu-fig__face">
        <circle cx={eye.x} cy={eye.y} r={2.4} />
      </g>
    )
  }
  const cx = head.x + face.x
  const cy = head.y + face.y
  return (
    <g className="wu-fig__face">
      <circle cx={cx - 8} cy={cy - 1} r={2.4} />
      <circle cx={cx + 8} cy={cy - 1} r={2.4} />
      <path d={`M${(cx - 3).toFixed(1)} ${(cy + 7).toFixed(1)} q3 3 6 0`} className="wu-fig__mouth" />
    </g>
  )
}

/** Spec §6.2: a figure doing each 易筋經 move, eased in and out with the breath. */
export function WarmupFigure({ move, amount, arms, side = 1, breath, progress = 0, label, className }: WarmupFigureProps) {
  // each move goes in on one breath and back on the other, so the lungs fill with the move or against it
  const goesInOnInhale = WARMUP.find((m) => m.id === move)?.into === 'inhale'
  const pose = figurePose(move, amount, side, { arms, fullness: goesInOnInhale ? amount : 1 - amount })
  const behind = ([0, 1] as const).filter((i) => pose.isBehind[i])
  const front = ([0, 1] as const).filter((i) => !pose.isBehind[i])
  const qi = breath ? alongSpine(pose.spine, breath === 'inhale' ? progress : 1 - progress) : null
  return (
    <svg
      className={`wu-fig${className ? ` ${className}` : ''}`}
      viewBox={`${-PAD} ${-PAD} ${FIGURE_W + 2 * PAD} ${FIGURE_H + 2 * PAD}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-move={move}
      data-side={side}
    >
      <line x1={FIGURE_W / 2 - 58} y1={GROUND_Y + 13} x2={FIGURE_W / 2 + 58} y2={GROUND_Y + 13} className="wu-fig__ground" />
      {behind.map((i) => (
        <Inked key={`b${i}`} shapes={armShapes(pose, i)} />
      ))}
      <Inked shapes={bodyShapes(pose)} />
      <path d={path(pose.spine)} className="wu-fig__spine" />
      <Inked shapes={headShapes(pose)} />
      <Face pose={pose} />
      {front.map((i) => (
        <Inked key={`f${i}`} shapes={armShapes(pose, i)} />
      ))}
      {qi && <circle cx={qi.x} cy={qi.y} r={7} className={`wu-fig__qi wu-fig__qi--${breath}`} />}
    </svg>
  )
}
