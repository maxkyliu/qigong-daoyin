import { useId } from 'react'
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
 * Ink-wash (水墨) style: plump shapes with one brushy ink outline round the whole body. Each
 * part is drawn three times: a dark shape a little larger (the outline), paper on top, then a
 * translucent grey wash (the robe light, the trousers darker). Where parts overlap, the
 * outlines merge into one silhouette. SVG filters roughen the outline into a brush edge and
 * let the washes bleed, so the figure still animates frame by frame with the breath.
 */
const OUTLINE = 3.8
const LEG_W = 27
const ARM_W = 16
const TORSO_W = 56
const BELLY_R = 37
const HAND_R = 8.5
const BUN_R = 7
/** Room round the figure for the outline, the paws overhead and the ground line. */
const PAD = 16

/** How dark a part's wash is: robe and sleeves light, trousers darker, skin bare paper. */
type Tone = 'robe' | 'trousers' | 'skin'

type Shape =
  | { readonly kind: 'line'; readonly pts: readonly Pt[]; readonly w: number }
  | { readonly kind: 'dot'; readonly c: Pt; readonly r: number }

const path = (pts: readonly Pt[]): string => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

interface InkedProps {
  shapes: readonly Shape[]
  tone: Tone
  /** This figure's own filter ids (several figures share a page). */
  fx: FilterIds
}

function Inked({ shapes, tone, fx }: InkedProps) {
  const layer = (grow: number, cls: string, filter?: string) => (
    <g className={cls} filter={filter}>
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
    <g className={`wu-fig__part wu-fig__part--${tone}`}>
      {layer(OUTLINE, 'wu-fig__ink', `url(#${fx.brush})`)}
      {layer(0, 'wu-fig__fill')}
      {tone !== 'skin' && layer(-1.5, 'wu-fig__wash', `url(#${fx.wash})`)}
    </g>
  )
}

interface FilterIds {
  brush: string
  wash: string
  paper: string
  hair: string
}

/** Brush edge: the outline wobbles and its ink bleeds a touch. Wash: the grey bleeds softly at its edges. */
function InkFilters({ fx, head, headR }: { fx: FilterIds; head: Pt; headR: number }) {
  return (
    <defs>
      <filter id={fx.brush} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={3} result="wobble" />
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale={3.5} xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation={0.45} />
      </filter>
      <filter id={fx.wash} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={11} result="bleed" />
        <feDisplacementMap in="SourceGraphic" in2="bleed" scale={7} xChannelSelector="R" yChannelSelector="B" result="spread" />
        <feGaussianBlur in="spread" stdDeviation={1.6} />
      </filter>
      <filter id={fx.paper} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.6 0.04" numOctaves={2} seed={5} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.09 0" />
      </filter>
      <clipPath id={fx.hair}>
        <circle cx={head.x} cy={head.y} r={headR} />
      </clipPath>
    </defs>
  )
}

const armShapes = (pose: FigurePose, i: 0 | 1): Shape[] => [
  { kind: 'line', pts: [pose.shoulders[i], pose.elbows[i], pose.hands[i]], w: ARM_W },
  { kind: 'dot', c: pose.hands[i], r: HAND_R },
]

/** Unit vector from the neck up through the head: where the crown points. */
function crownDir(pose: FigurePose): Pt {
  const neck = pose.spine[pose.spine.length - 1]
  const dx = pose.head.x - neck.x
  const dy = pose.head.y - neck.y
  const len = Math.hypot(dx, dy) || 1
  return { x: dx / len, y: dy / len }
}

/** The topknot sits on the crown, along the line from the neck through the head. */
function bun(pose: FigurePose): Pt {
  const d = crownDir(pose)
  const reach = pose.headR + BUN_R * 0.55
  return { x: pose.head.x + d.x * reach, y: pose.head.y + d.y * reach }
}

/** Ink hair: a wash of black over the crown, clipped to the head, and a solid-ink topknot. */
function Hair({ pose, fx }: { pose: FigurePose; fx: FilterIds }) {
  const d = crownDir(pose)
  const r = pose.headR
  const b = bun(pose)
  return (
    <g className="wu-fig__hair">
      <circle cx={pose.head.x + d.x * r} cy={pose.head.y + d.y * r} r={r * 0.76} clipPath={`url(#${fx.hair})`} filter={`url(#${fx.wash})`} />
      <circle cx={b.x} cy={b.y} r={BUN_R + 1.5} filter={`url(#${fx.brush})`} />
    </g>
  )
}

const legShapes = (pose: FigurePose): Shape[] =>
  ([0, 1] as const).map((i): Shape => ({ kind: 'line', pts: [pose.hips[i], pose.knees[i], pose.feet[i]], w: LEG_W }))

const torsoShapes = (pose: FigurePose): Shape[] => [
  { kind: 'line', pts: pose.spine, w: TORSO_W },
  { kind: 'dot', c: alongSpine(pose.spine, 0.2), r: BELLY_R },
]

/** The head keeps its own outline over the body, so it reads even when the body folds. */
const headShapes = (pose: FigurePose): Shape[] => [{ kind: 'dot', c: pose.head, r: pose.headR }]

function Face({ pose }: { pose: FigurePose }) {
  const { head, face } = pose
  if (pose.view === 'side') {
    const eye = { x: head.x + face.x * 1.6, y: head.y + face.y * 1.6 - 2 }
    return (
      <g className="wu-fig__face">
        <circle cx={eye.x - face.x * 0.9} cy={eye.y + 6} r={4.5} className="wu-fig__blush" />
        <circle cx={eye.x} cy={eye.y} r={2.4} />
      </g>
    )
  }
  const cx = head.x + face.x
  const cy = head.y + face.y
  return (
    <g className="wu-fig__face">
      <circle cx={cx - 12} cy={cy + 5} r={4.5} className="wu-fig__blush" />
      <circle cx={cx + 12} cy={cy + 5} r={4.5} className="wu-fig__blush" />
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
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const fx: FilterIds = { brush: `wu-brush-${uid}`, wash: `wu-wash-${uid}`, paper: `wu-paper-${uid}`, hair: `wu-hair-${uid}` }
  const sleeve = (i: 0 | 1) => <Inked key={`a${i}`} shapes={armShapes(pose, i)} tone="robe" fx={fx} />
  const view = { x: -PAD, y: -PAD, w: FIGURE_W + 2 * PAD, h: FIGURE_H + 2 * PAD }
  return (
    <svg
      className={`wu-fig${className ? ` ${className}` : ''}`}
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-move={move}
      data-side={side}
    >
      <InkFilters fx={fx} head={pose.head} headR={pose.headR} />
      <rect x={view.x} y={view.y} width={view.w} height={view.h} filter={`url(#${fx.paper})`} className="wu-fig__paper" />
      <ellipse cx={(pose.feet[0].x + pose.feet[1].x) / 2} cy={GROUND_Y + 11} rx={46} ry={5} className="wu-fig__shadow" filter={`url(#${fx.wash})`} />
      <path d={`M${FIGURE_W / 2 - 62} ${GROUND_Y + 13} q62 -3 124 1`} className="wu-fig__ground" filter={`url(#${fx.brush})`} />
      {behind.map(sleeve)}
      <Inked shapes={legShapes(pose)} tone="trousers" fx={fx} />
      <Inked shapes={torsoShapes(pose)} tone="robe" fx={fx} />
      <path d={path(pose.spine)} className="wu-fig__spine" />
      <Inked shapes={headShapes(pose)} tone="skin" fx={fx} />
      <Hair pose={pose} fx={fx} />
      <Face pose={pose} />
      {front.map(sleeve)}
      <g className="wu-fig__seal" transform={`translate(${view.x + view.w - 30} ${view.y + view.h - 34})`}>
        <rect width={20} height={24} rx={2} />
        <text x={10} y={17.5} textAnchor="middle">氣</text>
      </g>
      {qi && <circle cx={qi.x} cy={qi.y} r={7} className={`wu-fig__qi wu-fig__qi--${breath}`} />}
    </svg>
  )
}
