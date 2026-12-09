/** A run of slow breaths with no hold: in through the nose, then a longer out-breath. */

export type HalfBreath = 'inhale' | 'exhale'

export interface InOutRatio {
  readonly inhale: number
  readonly exhale: number
}

export interface BreathMoment {
  /** 0-based breath number. */
  readonly breath: number
  readonly phase: HalfBreath
  /** 0..1 through the current half-breath. */
  readonly progress: number
  readonly secondsLeft: number
  readonly duration: number
}

export const runSeconds = (ratio: InOutRatio, breaths: number): number => breaths * (ratio.inhale + ratio.exhale)

/** Where a run of `breaths` breaths stands `t` seconds in (held at the last moment once over). */
export function breathMoment(t: number, ratio: InOutRatio, breaths: number): BreathMoment {
  const per = ratio.inhale + ratio.exhale
  const clamped = Math.min(Math.max(t, 0), runSeconds(ratio, breaths) - 1e-6)
  const breath = Math.floor(clamped / per)
  const within = clamped - breath * per
  const isIn = within < ratio.inhale
  const duration = isIn ? ratio.inhale : ratio.exhale
  const into = isIn ? within : within - ratio.inhale
  return { breath, phase: isIn ? 'inhale' : 'exhale', progress: into / duration, secondsLeft: Math.ceil(duration - into), duration }
}
