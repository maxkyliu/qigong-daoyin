import { describe, expect, test } from 'vitest'
import { auraCentre, channels3D, mirror3D, point3D } from './body3d'
import { BM2_BELT_ARMS, BM4_ALL } from './routines-bamai'

describe('3D body positions', () => {
  test('midline points come from the side view: front of the body is +z, the back −z', () => {
    expect(point3D('shenque').z).toBeGreaterThan(20) // navel, front surface
    expect(point3D('mingmen').z).toBeLessThan(-15) // lower back
    expect(point3D('baihui')).toMatchObject({ x: 0 })
  })

  test('limb points take left–right and height from the front view and a set depth', () => {
    const laogong = point3D('laogong')
    expect(laogong.x).toBe(91)
    expect(laogong.z).toBeGreaterThan(0) // palm faces forward
    expect(point3D('shenshu').z).toBeLessThan(0) // the belt passes behind the body
    expect(mirror3D(laogong)).toEqual({ ...laogong, x: -91 })
  })

  test('points on neither figure, or with no depth, are refused', () => {
    expect(() => point3D('shaoshang')).toThrow(/not on the body figures/)
  })

  test('stage 4: 衝脈 once, and the belt, arm and leg channels on both sides', () => {
    const channels = channels3D(BM4_ALL)
    expect(channels).toHaveLength(1 + 5 * 2)
    expect(channels.map((c) => c.tone)).toContain(3)
    const belt = channels.filter((c) => c.id.startsWith('belt'))
    expect(belt).toHaveLength(2)
    expect(belt[1].points.map((p) => p.x)).toEqual(belt[0].points.map((p) => -p.x))
    expect(auraCentre(BM4_ALL)).toEqual(point3D('dantian'))
    expect(auraCentre(BM2_BELT_ARMS)).toBeNull()
  })
})
