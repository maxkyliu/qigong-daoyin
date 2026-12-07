import { describe, expect, test } from 'vitest'
import { pointFractions, smoothPath, swirlOffset } from './geometry'

describe('smoothPath', () => {
  test('returns empty string for no points', () => {
    expect(smoothPath([])).toBe('')
  })

  test('a single point is a zero-length move', () => {
    expect(smoothPath([{ x: 5, y: 6 }])).toBe('M5 6')
  })

  test('passes through every point with one cubic per gap', () => {
    const d = smoothPath([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 20, y: 10 },
    ])
    expect(d.startsWith('M0 0')).toBe(true)
    expect(d.match(/C/g)).toHaveLength(2)
    expect(d).toContain(' 10 0') // ends first curve at point 2
    expect(d.endsWith(' 20 10')).toBe(true)
  })
})

describe('pointFractions', () => {
  test('maps each point to the fraction of the nearest sample', () => {
    const samples = Array.from({ length: 11 }, (_, i) => ({ x: i, y: 0 })) // straight line 0..10
    const fr = pointFractions(samples, [
      { x: 0, y: 0 },
      { x: 5, y: 1 },
      { x: 10, y: 0 },
    ])
    expect(fr).toEqual([0, 0.5, 1])
  })

  test('returns zeros when there are no samples', () => {
    expect(pointFractions([], [{ x: 1, y: 1 }])).toEqual([0])
  })
})

describe('swirlOffset', () => {
  test('turns clockwise in the first half and counter-clockwise in the second', () => {
    const start = swirlOffset(0, 10, 1)
    const end = swirlOffset(1, 10, 1)
    expect(start.x).toBeCloseTo(0)
    expect(start.y).toBeCloseTo(-10)
    // after one CW turn and one CCW turn we are back at the top
    expect(end.x).toBeCloseTo(0)
    expect(end.y).toBeCloseTo(-10)
    // a quarter of the way through a 1-turn CW half (progress 0.125) is at 3 o'clock
    const q = swirlOffset(0.125, 10, 1)
    expect(q.x).toBeCloseTo(10)
    expect(q.y).toBeCloseTo(0)
  })
})
