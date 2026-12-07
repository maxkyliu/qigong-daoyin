/*
 * Fingertip camera pulse (photoplethysmography). With a fingertip over the
 * camera, each heartbeat briefly fills the skin with blood, which absorbs more
 * light: the frame's average red level dips once per beat. These pure
 * functions turn that red-level series into beats, heart rate and RMSSD.
 */

export interface Sample {
  /** Milliseconds (performance.now()). */
  readonly t: number
  /** Mean red level of the frame, 0–255. */
  readonly v: number
}

export interface PulseStats {
  /** Beats per minute, from the median beat-to-beat interval. */
  readonly bpm: number
  /** Root mean square of successive interval differences (ms): a common short-term HRV measure. */
  readonly rmssd: number
  /** Number of clean beat-to-beat intervals used. */
  readonly intervals: number
}

const TREND_WINDOW_MS = 1000
const SMOOTH_WINDOW_MS = 120
/** No two beats closer than this (caps the rate at 200 bpm). */
const MIN_BEAT_GAP_MS = 300
const IBI_MIN_MS = 333 // 180 bpm
const IBI_MAX_MS = 1500 // 40 bpm
/** Intervals further than this from the median are treated as motion artefacts or missed beats. */
const IBI_TOLERANCE = 0.25
export const MIN_INTERVALS = 10
/** Peaks smaller than this (red levels) are sensor noise, not a pulse. */
const MIN_AMPLITUDE = 0.05
/** Peaks below this fraction of the typical peak are ignored. */
const RELATIVE_FLOOR = 0.4

/** Centred moving average over a time window (samples need not be evenly spaced). */
function movingAverage(samples: readonly Sample[], windowMs: number): number[] {
  const half = windowMs / 2
  let lo = 0
  let hi = 0
  let sum = 0
  return samples.map((s) => {
    while (hi < samples.length && samples[hi].t <= s.t + half) sum += samples[hi++].v
    while (samples[lo].t < s.t - half) sum -= samples[lo++].v
    return sum / (hi - lo)
  })
}

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * Camera frames come ~33 ms apart, too coarse for beat-to-beat variability.
 * Fit a parabola through the peak and its neighbours to time it between frames.
 */
function refinePeak(samples: readonly Sample[], y: readonly number[], i: number): number {
  if (i === 0 || i === y.length - 1) return samples[i].t
  const curve = y[i - 1] - 2 * y[i] + y[i + 1]
  if (curve >= 0) return samples[i].t
  const offset = Math.max(-0.5, Math.min(0.5, (0.5 * (y[i - 1] - y[i + 1])) / curve))
  const step = offset < 0 ? samples[i].t - samples[i - 1].t : samples[i + 1].t - samples[i].t
  return samples[i].t + offset * step
}

/** Times (ms) of detected heartbeats. */
export function detectBeats(samples: readonly Sample[]): number[] {
  if (samples.length < 3) return []
  const trend = movingAverage(samples, TREND_WINDOW_MS)
  // invert so each beat (a dip in red) becomes a peak, and remove slow drift
  const pulse = samples.map((s, i) => ({ t: s.t, v: trend[i] - s.v }))
  const smooth = movingAverage(pulse, SMOOTH_WINDOW_MS)

  const radius = MIN_BEAT_GAP_MS / 2
  const isLocalMax = (i: number): boolean => {
    const { t } = samples[i]
    for (let j = i - 1; j >= 0 && samples[j].t >= t - radius; j--) if (smooth[j] >= smooth[i]) return false
    for (let j = i + 1; j < smooth.length && samples[j].t <= t + radius; j++) if (smooth[j] > smooth[i]) return false
    return true
  }
  const candidates = smooth.flatMap((v, i) => (v > MIN_AMPLITUDE && isLocalMax(i) ? [i] : []))
  if (candidates.length === 0) return []
  // a real beat stands out: drop small bumps (noise in the gap after a missed beat)
  const floor = median(candidates.map((i) => smooth[i])) * RELATIVE_FLOOR

  const beats: number[] = []
  candidates
    .filter((i) => smooth[i] >= floor)
    .forEach((i) => {
      const t = refinePeak(samples, smooth, i)
      if (beats.length === 0 || t - beats[beats.length - 1] >= MIN_BEAT_GAP_MS) beats.push(t)
    })
  return beats
}

/** Heart rate and RMSSD from beat times; null when there are too few clean intervals. */
export function pulseStats(beats: readonly number[]): PulseStats | null {
  const ibis = beats.slice(1).map((t, i) => t - beats[i])
  const plausible = ibis.filter((x) => x >= IBI_MIN_MS && x <= IBI_MAX_MS)
  if (plausible.length < MIN_INTERVALS) return null
  const mid = median(plausible)
  const isClean = (x: number): boolean => x >= IBI_MIN_MS && x <= IBI_MAX_MS && Math.abs(x - mid) <= mid * IBI_TOLERANCE
  const clean = ibis.filter(isClean)
  if (clean.length < MIN_INTERVALS) return null

  // successive differences only between neighbouring intervals that are both clean
  const diffs = ibis.slice(1).flatMap((x, i) => (isClean(x) && isClean(ibis[i]) ? [x - ibis[i]] : []))
  const rmssd = diffs.length ? Math.sqrt(diffs.reduce((a, d) => a + d * d, 0) / diffs.length) : 0
  return { bpm: Math.round(60000 / median(clean)), rmssd: Math.round(rmssd), intervals: clean.length }
}

/** A fingertip pressed on the lens (lit by the flash or daylight) gives a bright, strongly red frame. */
export function isFingerOnLens(r: number, g: number, b: number): boolean {
  return r > 90 && r > g * 1.8 && r > b * 1.8
}
