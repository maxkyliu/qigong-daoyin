import { describe, expect, test } from 'vitest'
import { levelFromSamples, MIC_FULL, smoothLevel } from './micLevel'

describe('voice level from the microphone', () => {
  test('silence and room hiss read 0; a full sound reads 1', () => {
    expect(levelFromSamples([])).toBe(0)
    expect(levelFromSamples(new Float32Array(256))).toBe(0)
    expect(levelFromSamples(new Float32Array(256).fill(0.005))).toBe(0)
    expect(levelFromSamples(new Float32Array(256).fill(MIC_FULL * 2))).toBe(1)
    const mid = levelFromSamples(new Float32Array(256).fill(0.066))
    expect(mid).toBeGreaterThan(0.4)
    expect(mid).toBeLessThan(0.6)
  })

  test('the level eases towards each new reading', () => {
    expect(smoothLevel(0, 1)).toBeCloseTo(0.25)
    expect(smoothLevel(1, 1)).toBe(1)
  })
})
