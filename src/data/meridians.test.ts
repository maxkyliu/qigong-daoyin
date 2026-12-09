import { describe, expect, test } from 'vitest'
import { ACUPOINTS } from './acupoints'
import { findSword } from './liumai'
import { findMeridian, MERIDIAN_GROUPS, MERIDIANS, meridianArg, meridianAtHour, meridianFromArg, neighbour } from './meridians'
import { MERIDIAN_PATHS, ORGAN_SHAPES } from './meridians3d'

describe('twelve primary channels', () => {
  test('three channels in each of the four groups, one organ each', () => {
    expect(MERIDIANS).toHaveLength(12)
    MERIDIAN_GROUPS.forEach((g) => expect(MERIDIANS.filter((m) => m.group === g), g).toHaveLength(3))
    expect(new Set(MERIDIANS.map((m) => m.id)).size).toBe(12)
    expect(new Set(MERIDIANS.map((m) => m.organ)).size).toBe(12)
  })

  test('子午流注: the twelve two-hour slots cover the day once each, from 寅時 in the lung', () => {
    expect(MERIDIANS[0]).toMatchObject({ id: 'LU', startHour: 3 })
    const hours = MERIDIANS.map((m) => m.startHour).sort((a, b) => a - b)
    expect(hours).toEqual([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23])
    expect(meridianAtHour(3).id).toBe('LU')
    expect(meridianAtHour(4.9).id).toBe('LU')
    expect(meridianAtHour(12).id).toBe('HT')
    expect(meridianAtHour(23).id).toBe('GB')
    expect(meridianAtHour(0).id).toBe('GB')
    expect(meridianAtHour(2).id).toBe('LR')
    expect(meridianAtHour(24 + 17).id).toBe('KI')
    expect(neighbour(findMeridian('LR'), 1).id).toBe('LU') // 丑 → 寅 wraps round
    expect(neighbour(findMeridian('LU'), -1).id).toBe('LR')
  })

  test('hand channels reuse their 六脈神劍 sword; every key point exists', () => {
    MERIDIANS.filter((m) => m.group.startsWith('hand')).forEach((m) => {
      expect(m.swordId, m.id).toBeDefined()
      expect(findSword(m.swordId).meridian, m.id).toEqual(m.name)
    })
    MERIDIANS.forEach((m) => m.pointIds.forEach((id) => expect(ACUPOINTS.has(id), `${m.id}: ${id}`).toBe(true)))
  })

  test('channels travel in routes as lowercase codes, which the route pattern allows', () => {
    expect(meridianArg('BL')).toBe('bl')
    expect(meridianFromArg('bl')?.id).toBe('BL')
    expect(meridianFromArg(undefined)).toBeUndefined()
    expect(meridianFromArg('xx')).toBeUndefined()
  })

  test('findMeridian throws for unknown ids', () => {
    expect(findMeridian('KI').organ).toBe('kidney')
    expect(() => findMeridian('XX')).toThrow(/Unknown meridian/)
  })
})

describe('3D paths and organs', () => {
  const at = (id: keyof typeof MERIDIAN_PATHS, end: 0 | -1) => MERIDIAN_PATHS[id].at(end)!
  const isHand = (v: { y: number }) => v.y < -55
  const isFoot = (v: { y: number }) => v.y < -270
  const isHead = (v: { y: number }) => v.y > 200
  const isTrunk = (v: { x: number; y: number }) => Math.abs(v.x) < 50 && v.y > 0 && v.y < 200

  test('each channel flows the classic way: 手三陰 chest→hand, 手三陽 hand→head, 足三陽 head→foot, 足三陰 foot→chest', () => {
    MERIDIANS.forEach((m) => {
      const [start, end] = [at(m.id, 0), at(m.id, -1)]
      const flows = {
        handYin: isTrunk(start) && isHand(end),
        handYang: isHand(start) && isHead(end),
        footYang: isHead(start) && isFoot(end),
        footYin: isFoot(start) && isTrunk(end),
      }
      expect(flows[m.group], m.id).toBe(true)
    })
  })

  test('paths are drawn on the figure’s left side and every organ has a shape', () => {
    Object.entries(MERIDIAN_PATHS).forEach(([id, pts]) => {
      expect(pts.length, id).toBeGreaterThanOrEqual(6)
      pts.forEach((v) => {
        expect(Number.isFinite(v.x + v.y + v.z), id).toBe(true)
        expect(v.x, id).toBeGreaterThanOrEqual(0)
      })
    })
    MERIDIANS.forEach((m) => expect(ORGAN_SHAPES[m.organ].length, m.organ).toBeGreaterThan(0))
  })
})
