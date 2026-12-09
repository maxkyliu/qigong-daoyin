/** Quietest sound counted as voicing, and the level that fills the meter (RMS, −1..1 samples). */
export const MIC_FLOOR = 0.012
export const MIC_FULL = 0.12

/** How loud a block of samples is, 0 (silence) to 1 (a clear, full sound). */
export function levelFromSamples(samples: ArrayLike<number>): number {
  if (samples.length === 0) return 0
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
  const rms = Math.sqrt(sum / samples.length)
  return Math.min(1, Math.max(0, (rms - MIC_FLOOR) / (MIC_FULL - MIC_FLOOR)))
}

/** Eases a level towards the next reading so the ripple does not flicker. */
export const smoothLevel = (prev: number, next: number, k = 0.25): number => prev + (next - prev) * k
