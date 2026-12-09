/*
 * Plain mechanics behind spec §6.4: why a soft 輕功 landing hurts less, and why a bed of
 * nails does not pierce the skin. Simple models (constant deceleration, evenly shared load)
 * that show the idea, not lab-grade figures.
 */

/** Gravity, m/s². */
export const G = 9.81
/** Area of one nail tip, m² (about a 1 mm-wide point). */
export const NAIL_TIP_M2 = 1e-6
/**
 * Rough pressure at which a nail point starts to pierce skin, kPa. Skin puncture needs
 * a few newtons on a sharp tip; this ballpark is for the illustration only.
 */
export const SKIN_LIMIT_KPA = 3000

const mustBePositive = (name: string, v: number): void => {
  if (!(v > 0) || !Number.isFinite(v)) throw new RangeError(`${name} must be a positive number`)
}

/** Speed when landing from (or taking off for) a jump of `height` metres. */
export function takeoffSpeed(height: number): number {
  if (!(height >= 0)) throw new RangeError('height must be 0 or more')
  return Math.sqrt(2 * G * height)
}

export interface Landing {
  /** Speed at touchdown, m/s. */
  readonly speed: number
  /** Time to come to rest, s. */
  readonly stopSeconds: number
  /** Average force from the ground while stopping, N. */
  readonly newtons: number
  /** The same force as a multiple of body weight. */
  readonly bodyWeights: number
}

/**
 * Landing from a drop of `height` m and stopping over `stopDistance` m (how far the hips sink as
 * ankles, knees and hips bend). With constant deceleration the ground pushes with
 * weight × (1 + height ÷ stopDistance): sinking further means stopping more gently.
 */
export function landing(massKg: number, height: number, stopDistance: number): Landing {
  mustBePositive('mass', massKg)
  mustBePositive('stopping distance', stopDistance)
  const speed = takeoffSpeed(height)
  const bodyWeights = 1 + height / stopDistance
  return {
    speed,
    stopSeconds: speed === 0 ? 0 : (2 * stopDistance) / speed,
    newtons: massKg * G * bodyWeights,
    bodyWeights,
  }
}

export interface NailLoad {
  readonly newtonsEach: number
  readonly kPaEach: number
  readonly isSafe: boolean
}

/** Lying still on `nails` evenly loaded nails. */
export function nailPressure(massKg: number, nails: number): NailLoad {
  mustBePositive('mass', massKg)
  mustBePositive('nail count', nails)
  const newtonsEach = (massKg * G) / nails
  const kPaEach = newtonsEach / NAIL_TIP_M2 / 1000
  return { newtonsEach, kPaEach, isSafe: kPaEach < SKIN_LIMIT_KPA }
}
