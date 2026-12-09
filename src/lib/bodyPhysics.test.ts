import { describe, expect, test } from 'vitest'
import { G, landing, nailPressure, SKIN_LIMIT_KPA, takeoffSpeed } from './bodyPhysics'

describe('landing from a jump (輕功 落地)', () => {
  test('falling 0.5 m you land at about 3.1 m/s', () => {
    expect(takeoffSpeed(0.5)).toBeCloseTo(Math.sqrt(2 * G * 0.5))
    expect(takeoffSpeed(0.5)).toBeCloseTo(3.13, 2)
  })

  test('the peak force is your weight times 1 + drop ÷ stopping distance', () => {
    const stiff = landing(60, 0.5, 0.05)
    expect(stiff.bodyWeights).toBeCloseTo(11)
    expect(stiff.newtons).toBeCloseTo(60 * G * 11)
    const soft = landing(60, 0.5, 0.4)
    expect(soft.bodyWeights).toBeCloseTo(2.25)
  })

  test('a soft landing takes longer to stop, so the force is lower', () => {
    const stiff = landing(60, 0.5, 0.05)
    const soft = landing(60, 0.5, 0.4)
    expect(soft.stopSeconds).toBeCloseTo(stiff.stopSeconds * 8)
    expect(soft.stopSeconds).toBeCloseTo((2 * 0.4) / takeoffSpeed(0.5))
    expect(soft.newtons).toBeLessThan(stiff.newtons / 4)
  })

  test('standing still is just your weight', () => {
    expect(landing(70, 0, 0.3).bodyWeights).toBe(1)
  })

  test('rejects impossible numbers', () => {
    expect(() => landing(60, 0.5, 0)).toThrow()
    expect(() => landing(-1, 0.5, 0.2)).toThrow()
    expect(() => takeoffSpeed(-0.1)).toThrow()
  })
})

describe('bed of nails (釘床)', () => {
  test('one nail takes the whole weight and pierces skin; hundreds share it safely', () => {
    const one = nailPressure(60, 1)
    expect(one.newtonsEach).toBeCloseTo(60 * G)
    expect(one.kPaEach).toBeGreaterThan(SKIN_LIMIT_KPA)
    expect(one.isSafe).toBe(false)
    const many = nailPressure(60, 600)
    expect(many.newtonsEach).toBeCloseTo((60 * G) / 600)
    expect(many.isSafe).toBe(true)
  })

  test('rejects zero nails', () => {
    expect(() => nailPressure(60, 0)).toThrow()
  })
})
