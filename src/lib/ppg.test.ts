import { describe, expect, test } from 'vitest'
import { detectBeats, isFingerOnLens, pulseStats, type Sample } from './ppg'

const FPS = 30

/** Deterministic pseudo-noise so tests are repeatable. */
const noise = (i: number): number => Math.sin(i * 12.9898) * 0.3

/** Synthetic fingertip signal: slow drift plus a dip at each beat time. */
function synth(beatTimes: readonly number[], secs: number, depth = 4): Sample[] {
  return Array.from({ length: secs * FPS }, (_, i) => {
    const t = (i * 1000) / FPS
    const dip = beatTimes.reduce((acc, b) => acc + Math.exp(-(((t - b) / 70) ** 2)), 0)
    return { t, v: 180 + 6 * Math.sin((2 * Math.PI * t) / 9000) - depth * dip + noise(i) }
  })
}

/** Beat times for intervals alternating between a and b ms. */
const alternating = (a: number, b: number, secs: number): number[] => {
  const out: number[] = []
  for (let t = 300, k = 0; t < secs * 1000; t += k++ % 2 ? b : a) out.push(t)
  return out
}

describe('detectBeats + pulseStats', () => {
  test('recovers heart rate and RMSSD from a clean 72 bpm signal', () => {
    const truth = alternating(803, 863, 60) // mean 833 ms ≈ 72 bpm, successive differences ±60 ms
    const stats = pulseStats(detectBeats(synth(truth, 60)))
    expect(stats).not.toBeNull()
    expect(stats!.bpm).toBeGreaterThanOrEqual(70)
    expect(stats!.bpm).toBeLessThanOrEqual(74)
    expect(stats!.rmssd).toBeGreaterThan(45)
    expect(stats!.rmssd).toBeLessThan(75)
  })

  test('a steady 60 bpm signal has a low RMSSD', () => {
    const stats = pulseStats(detectBeats(synth(alternating(1000, 1000, 40), 40)))
    expect(stats?.bpm).toBe(60)
    expect(stats!.rmssd).toBeLessThan(20)
  })

  test('drops a missed beat instead of letting it inflate RMSSD', () => {
    const truth = alternating(833, 833, 50).filter((_, i) => i !== 20)
    const stats = pulseStats(detectBeats(synth(truth, 50)))
    expect(stats?.bpm).toBe(72)
    expect(stats!.rmssd).toBeLessThan(20)
  })

  test('too little signal gives no result', () => {
    expect(pulseStats(detectBeats(synth(alternating(833, 833, 5), 5)))).toBeNull()
    expect(pulseStats([])).toBeNull()
    expect(detectBeats([{ t: 0, v: 1 }])).toEqual([])
  })

  test('a flat signal (no finger, no pulse) gives no result', () => {
    const flat = Array.from({ length: 30 * FPS }, (_, i) => ({ t: (i * 1000) / FPS, v: 120 + noise(i) * 0.01 }))
    expect(pulseStats(detectBeats(flat))).toBeNull()
  })
})

test('isFingerOnLens wants a bright, strongly red frame', () => {
  expect(isFingerOnLens(200, 40, 30)).toBe(true)
  expect(isFingerOnLens(120, 110, 100)).toBe(false) // room scene
  expect(isFingerOnLens(40, 10, 10)).toBe(false) // too dark
})
