import { regionOf, VERTEBRAE, type SpineAction, type SpineRegion } from '../data/yijinjing'

/** How one vertebra turns relative to the one below it (radians), and the gap scale above it. */
export interface VertebraPose {
  /** Forward bend (flexion). */
  readonly bow: number
  /** Side bend, + to the figure's left. */
  readonly side: number
  /** Turn about the spine's own axis, + to the left. */
  readonly twist: number
  /** Gap to the next vertebra, times its rest length. */
  readonly stretch: number
  /** How brightly it is lit, 0..1. */
  readonly glow: number
}

/** The whole spine's range at the full move, shared out over the vertebrae that do the work. */
const TOTAL_TWIST = (70 * Math.PI) / 180
const TOTAL_SIDE = (35 * Math.PI) / 180
const TOTAL_BOW = (95 * Math.PI) / 180
const MAX_STRETCH = 0.14
/** Lit a little even when still, so the spine is always readable. */
const GLOW_FLOOR = 0.25

/** The bow rolls down from the neck: vertebra i starts once the roll reaches it. */
export function rollShare(index: number, amount: number): number {
  const start = (index / VERTEBRAE.length) * 0.6
  return Math.min(1, Math.max(0, (amount - start) / 0.4))
}

/**
 * The pose of every vertebra, top (C1) to bottom (L5), `amount` (0..1) of the way into
 * a move; `side` picks left (1) or right (−1) for turns and side bends.
 */
export function spinePose(
  action: SpineAction,
  weights: Readonly<Record<SpineRegion, number>>,
  amount: number,
  side: 1 | -1 = 1,
): VertebraPose[] {
  const w = VERTEBRAE.map((_, i) => weights[regionOf(i)])
  const sum = w.reduce((a, x) => a + x, 0)
  return w.map((wi, i) => {
    const share = wi / sum
    const pose = { bow: 0, side: 0, twist: 0, stretch: 1, glow: GLOW_FLOOR + (1 - GLOW_FLOOR) * wi * amount }
    switch (action) {
      case 'lengthen':
        return { ...pose, stretch: 1 + MAX_STRETCH * wi * amount }
      case 'twist':
        return { ...pose, twist: side * TOTAL_TWIST * share * amount }
      case 'sideBend':
        return { ...pose, side: side * TOTAL_SIDE * share * amount }
      case 'bow': {
        const rolled = rollShare(i, amount)
        return { ...pose, bow: TOTAL_BOW * share * rolled, glow: GLOW_FLOOR + (1 - GLOW_FLOOR) * rolled }
      }
      default:
        return { ...pose, stretch: 1 + 0.03 * wi * amount }
    }
  })
}
