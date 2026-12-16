import type { WarmupMove } from '../data/yijinjing'

/*
 * The 易筋經 warm-up figure (spec §6.2): where each joint sits, `amount` (0..1) of the way
 * into a move. Five moves are drawn from the front; 打躬勢 is drawn side-on, where a bow
 * reads. Coordinates are SVG units in a FIGURE_W × FIGURE_H box, y down.
 */

export const FIGURE_W = 240
export const FIGURE_H = 260
export const GROUND_Y = 250
const CENTRE_X = FIGURE_W / 2
const TORSO = 74
const SHOULDER_HALF = 26
const HIP_HALF = 13
const FOOT_HALF = 24
/** A big round head, chubby line-art style, sitting low on the shoulders. */
const HEAD_R = 22

export interface Pt {
  readonly x: number
  readonly y: number
}

/** An arm relative to its own shoulder: x outward from the body, y down. */
interface ArmSpec {
  readonly elbow: Pt
  readonly hand: Pt
  /** Behind the back or head: drawn faintly, behind the body. */
  readonly behind?: boolean
}

interface FrontSpec {
  /** Side bend, degrees: + tips the top towards the viewer's right. */
  readonly lean: number
  /** Turn of the upper body, 0..1 of the full twist; the shoulders narrow as it turns. */
  readonly twist: number
  readonly stretch: number
  readonly kneeBend: number
  /** −1 looking up … 1 looking down. */
  readonly look: number
  /** −1 face turned to the viewer's left … 1 to the right. */
  readonly turn: number
  /** The arm on the viewer's left, and on the right. */
  readonly arms: readonly [ArmSpec, ArmSpec]
}

export interface FigurePose {
  readonly view: 'front' | 'side'
  /** Pelvis to the base of the neck. */
  readonly spine: readonly Pt[]
  readonly head: Pt
  readonly headR: number
  /** Which way the face points, a small offset from the head's centre. */
  readonly face: Pt
  /** Viewer's left, then right (side view: far arm, then near arm). */
  readonly shoulders: readonly [Pt, Pt]
  readonly elbows: readonly [Pt, Pt]
  readonly hands: readonly [Pt, Pt]
  readonly isBehind: readonly [boolean, boolean]
  readonly hips: readonly [Pt, Pt]
  readonly knees: readonly [Pt, Pt]
  readonly feet: readonly [Pt, Pt]
}

const pt = (x: number, y: number): Pt => ({ x, y })
const add = (a: Pt, b: Pt): Pt => pt(a.x + b.x, a.y + b.y)
const scale = (a: Pt, k: number): Pt => pt(a.x * k, a.y * k)
const mix = (a: number, b: number, k: number): number => a + (b - a) * k
const mixPt = (a: Pt, b: Pt, k: number): Pt => pt(mix(a.x, b.x, k), mix(a.y, b.y, k))
const rad = (deg: number): number => (deg * Math.PI) / 180

/** Rotate a vector clockwise on screen (y down) by `deg`. */
function rot(v: Pt, deg: number): Pt {
  const c = Math.cos(rad(deg))
  const s = Math.sin(rad(deg))
  return pt(v.x * c - v.y * s, v.x * s + v.y * c)
}

const DOWN: ArmSpec = { elbow: pt(6, 34), hand: pt(8, 66) }
const AT_CHEST: ArmSpec = { elbow: pt(20, 30), hand: pt(-SHOULDER_HALF, 14) }
const OVERHEAD: ArmSpec = { elbow: pt(12, -36), hand: pt(-17, -74) }
const BEHIND_HEAD: ArmSpec = { elbow: pt(30, -24), hand: pt(-12, -48), behind: true }
const BEHIND_BACK: ArmSpec = { elbow: pt(16, 28), hand: pt(-16, 50), behind: true }
const FIST_AT_WAIST: ArmSpec = { elbow: pt(18, 26), hand: pt(4, 48) }
const REACH_OVER: ArmSpec = { elbow: pt(4, -38), hand: pt(-18, -76) }
const ON_DANTIAN: ArmSpec = { elbow: pt(16, 42), hand: pt(-20, 62) }

const STAND: FrontSpec = { lean: 0, twist: 0, stretch: 1, kneeBend: 0, look: 0, turn: 0, arms: [DOWN, DOWN] }

type FrontMove = Exclude<WarmupMove['id'], 'dagong'>

/**
 * Each front-view move's start and end for side 1, the figure's own left: it turns or bends to
 * its left, which is the viewer's right, and its right arm (on the viewer's left) leads.
 */
const FRONT_MOVES: Readonly<Record<FrontMove, readonly [FrontSpec, FrontSpec]>> = {
  weituo: [STAND, { ...STAND, stretch: 1.04, arms: [AT_CHEST, AT_CHEST] }],
  tuotian: [
    { ...STAND, arms: [AT_CHEST, AT_CHEST] },
    { ...STAND, stretch: 1.08, look: -1, arms: [OVERHEAD, OVERHEAD] },
  ],
  baDao: [
    { ...STAND, arms: [BEHIND_HEAD, BEHIND_BACK] },
    { ...STAND, twist: 1, turn: 1, arms: [BEHIND_HEAD, BEHIND_BACK] },
  ],
  tanZhao: [
    { ...STAND, arms: [DOWN, FIST_AT_WAIST] },
    { ...STAND, lean: 24, look: -0.4, arms: [REACH_OVER, FIST_AT_WAIST] },
  ],
  heqi: [
    { ...STAND, kneeBend: 0.15, arms: [ON_DANTIAN, ON_DANTIAN] },
    { ...STAND, stretch: 1.03, kneeBend: 0.35, look: 0.3, arms: [ON_DANTIAN, ON_DANTIAN] },
  ],
}

const deg = (v: Pt): number => (Math.atan2(v.y, v.x) * 180) / Math.PI
const fromPolar = (angle: number, length: number): Pt => pt(Math.cos(rad(angle)) * length, Math.sin(rad(angle)) * length)
/** The short way round from angle a to angle b, degrees. */
const turnTo = (a: number, b: number): number => ((((b - a) % 360) + 540) % 360) - 180

/**
 * Blend two arm positions the way a limb moves: the upper arm swings about the shoulder and
 * the elbow opens or closes, so the hand travels in an arc instead of a straight line through
 * the body, and the arm keeps its length on the way.
 */
function mixArm(a: ArmSpec, b: ArmSpec, k: number): ArmSpec {
  const fore = (s: ArmSpec): Pt => pt(s.hand.x - s.elbow.x, s.hand.y - s.elbow.y)
  const [upperA, upperB] = [deg(a.elbow), deg(b.elbow)]
  const [bendA, bendB] = [deg(fore(a)) - upperA, deg(fore(b)) - upperB]
  const upper = upperA + turnTo(upperA, upperB) * k
  const bend = bendA + turnTo(bendA, bendB) * k
  const elbow = fromPolar(upper, mix(Math.hypot(a.elbow.x, a.elbow.y), Math.hypot(b.elbow.x, b.elbow.y), k))
  const forearm = fromPolar(upper + bend, mix(Math.hypot(fore(a).x, fore(a).y), Math.hypot(fore(b).x, fore(b).y), k))
  return { elbow, hand: add(elbow, forearm), behind: k < 0.5 ? a.behind : b.behind }
}

function mixFront(a: FrontSpec, b: FrontSpec, k: number, armK: number): FrontSpec {
  return {
    lean: mix(a.lean, b.lean, k),
    twist: mix(a.twist, b.twist, k),
    stretch: mix(a.stretch, b.stretch, k),
    kneeBend: mix(a.kneeBend, b.kneeBend, k),
    look: mix(a.look, b.look, k),
    turn: mix(a.turn, b.turn, k),
    arms: [mixArm(a.arms[0], b.arms[0], armK), mixArm(a.arms[1], b.arms[1], armK)],
  }
}

/** The mirror image: the other arm leads, the bend and turn go the other way. */
const mirrorFront = (s: FrontSpec): FrontSpec => ({ ...s, lean: -s.lean, turn: -s.turn, arms: [s.arms[1], s.arms[0]] })

function legs(hipY: number, kneeBend: number): Pick<FigurePose, 'hips' | 'knees' | 'feet'> {
  const hips = [pt(CENTRE_X - HIP_HALF, hipY), pt(CENTRE_X + HIP_HALF, hipY)] as const
  const feet = [pt(CENTRE_X - FOOT_HALF, GROUND_Y), pt(CENTRE_X + FOOT_HALF, GROUND_Y)] as const
  const kneeY = (hipY + GROUND_Y) / 2
  const knees = [
    pt((hips[0].x + feet[0].x) / 2 - 7 * kneeBend, kneeY),
    pt((hips[1].x + feet[1].x) / 2 + 7 * kneeBend, kneeY),
  ] as const
  return { hips, knees, feet }
}

/** How far the chest rises and the shoulders lift and widen with full lungs. */
const BREATH_STRETCH = 0.02
const BREATH_LIFT = 2.5
const BREATH_WIDEN = 1.5

function frontPose(s: FrontSpec, fullness: number): FigurePose {
  const hipY = 170 + 14 * s.kneeBend
  const hip = pt(CENTRE_X, hipY)
  const half = (TORSO / 2) * (s.stretch + BREATH_STRETCH * fullness)
  // the bend shares itself along the spine, so the back curves rather than hinging
  const mid = add(hip, rot(pt(0, -half), s.lean / 2))
  const neck = add(mid, rot(pt(0, -half), s.lean))
  const shoulderBase = add(neck, rot(pt(0, 8 - BREATH_LIFT * fullness), s.lean))
  const sw = (SHOULDER_HALF + BREATH_WIDEN * fullness) * (1 - 0.45 * s.twist)
  const shoulders = [add(shoulderBase, rot(pt(-sw, 0), s.lean)), add(shoulderBase, rot(pt(sw, 0), s.lean))] as const
  const arm = (i: 0 | 1, which: 'elbow' | 'hand'): Pt => {
    const out = i === 0 ? -1 : 1
    const local = s.arms[i][which]
    return add(shoulders[i], rot(pt(local.x * out, local.y), s.lean))
  }
  return {
    view: 'front',
    spine: [hip, mid, neck],
    head: add(neck, rot(pt(0, -(HEAD_R + 2)), s.lean * 1.2)),
    headR: HEAD_R,
    face: pt(6 * s.turn, 5 * s.look),
    shoulders,
    elbows: [arm(0, 'elbow'), arm(1, 'elbow')],
    hands: [arm(0, 'hand'), arm(1, 'hand')],
    isBehind: [Boolean(s.arms[0].behind), Boolean(s.arms[1].behind)],
    ...legs(hipY, s.kneeBend),
  }
}

const easeInOut = (x: number): number => 0.5 - Math.cos(Math.PI * x) / 2

/** Share of a stage of the roll-down that has happened by `a`. */
export function rollStage(a: number, start: number, end: number): number {
  return easeInOut(Math.min(1, Math.max(0, (a - start) / (end - start))))
}

/**
 * A brief settle into the knees at the start of a move (and as it lands back at the end):
 * 0 at `a` = 0, a peak a little way in, gone by `until`.
 */
export function settle(a: number, until = 0.35): number {
  return a >= until ? 0 : Math.sin((Math.PI * Math.max(0, a)) / until)
}
const SETTLE = 0.12

/** Where the bow's three parts bend, degrees forward from upright at the full bow. */
const BOW_LUMBAR = 45
const BOW_THORACIC = 40
const BOW_NECK = 35

/**
 * 打躬勢 side-on, facing right: the bow rolls down from the neck, then the mid-back, then the
 * lower back; coming up reverses it, so the head rises last.
 */
function bowPose(a: number): FigurePose {
  const lumbar = BOW_LUMBAR * rollStage(a, 0.6, 1)
  const thoracic = lumbar + BOW_THORACIC * rollStage(a, 0.3, 0.7)
  const neckAngle = thoracic + BOW_NECK * rollStage(a, 0, 0.4)
  const dir = (deg: number): Pt => pt(Math.sin(rad(deg)), -Math.cos(rad(deg)))
  const forward = (deg: number): Pt => pt(Math.cos(rad(deg)), Math.sin(rad(deg)))
  // the knees soften as the body folds, with a small settle first
  const kneeBend = 0.2 + 0.1 * a + SETTLE * settle(a)
  // the hips ease back to balance as the body folds
  const hip = pt(CENTRE_X - 10 * a, 172 + 6 * kneeBend)
  const p1 = add(hip, scale(dir(lumbar), 28))
  const shoulder = add(p1, scale(dir(thoracic), 30))
  const neck = add(shoulder, scale(dir(neckAngle), 16))
  const head = add(neck, scale(dir(neckAngle), HEAD_R + 2))
  const elbow = add(add(shoulder, scale(dir(neckAngle), 12)), scale(forward(neckAngle), 22))
  const hand = add(head, scale(forward(neckAngle), 2))
  const foot = pt(CENTRE_X + 4, GROUND_Y)
  const knee = pt((hip.x + foot.x) / 2 + 12 * kneeBend + 4, (hip.y + GROUND_Y) / 2)
  const far = pt(-3, -2)
  return {
    view: 'side',
    spine: [hip, p1, shoulder, neck],
    head,
    headR: HEAD_R,
    face: scale(forward(neckAngle), 6),
    shoulders: [add(shoulder, far), shoulder],
    elbows: [add(elbow, far), elbow],
    hands: [add(hand, far), hand],
    isBehind: [true, false],
    hips: [add(hip, far), hip],
    knees: [add(knee, pt(-6, 0)), knee],
    feet: [add(foot, pt(-8, 0)), foot],
  }
}

export interface PoseMotion {
  /** How far into the move the arms are: a little behind the body when they trail it. */
  readonly arms?: number
  /** 0 empty … 1 full lungs: the chest rises and the shoulders lift a little. */
  readonly fullness?: number
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x))

/**
 * The figure `amount` (0..1) of the way into `move`; `side` −1 mirrors turns and side bends.
 * `motion` adds the arms trailing the body and the breath in the chest.
 */
export function figurePose(move: WarmupMove['id'], amount: number, side: 1 | -1 = 1, motion: PoseMotion = {}): FigurePose {
  const k = clamp01(amount)
  if (move === 'dagong') return bowPose(k)
  const [from, to] = FRONT_MOVES[move]
  const spec = mixFront(from, to, k, clamp01(motion.arms ?? k))
  const settled = move === 'heqi' ? { ...spec, kneeBend: spec.kneeBend + SETTLE * settle(k) } : spec
  return frontPose(side === 1 ? settled : mirrorFront(settled), clamp01(motion.fullness ?? 0))
}

/** How long, in seconds, the arms take to catch up with the body (follow-through). */
export const ARM_LAG = 0.18

/**
 * Ease `value` towards `target` over `dt` seconds, so a limb trails the motion that leads it.
 * A jump in time (a reset, a pause, a new move) snaps straight to the target.
 */
export function trail(value: number, target: number, dt: number, lag = ARM_LAG): number {
  if (!(dt > 0) || dt > 0.5) return target
  return value + (target - value) * (1 - Math.exp(-dt / lag))
}

/** A point `along` (0..1) the spine polyline, pelvis to neck: where the breath's light is. */
export function alongSpine(spine: readonly Pt[], along: number): Pt {
  const lengths = spine.slice(1).map((p, i) => Math.hypot(p.x - spine[i].x, p.y - spine[i].y))
  const total = lengths.reduce((s, l) => s + l, 0)
  let left = Math.min(1, Math.max(0, along)) * total
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) return mixPt(spine[i], spine[i + 1], lengths[i] ? Math.min(1, left / lengths[i]) : 0)
    left -= lengths[i]
  }
  return spine[0]
}
