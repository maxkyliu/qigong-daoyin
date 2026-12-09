import { describe, expect, test } from 'vitest'
import { ACUPOINTS, getAcupoint, mirrorPoint, pointIn } from './acupoints'
import { BA_MAI_STAGES, BM2_BELT_ARMS, BM3_LEGS } from './routines-bamai'
import { COURSES, findCourse, findRoutine, ROUTINES, XIAO_ZHOU_TIAN } from './routines'
import type { Routine } from '../engine/types'

const stepsOf = (r: Routine) => [r.prepare, ...r.cycle, r.close, ...(r.backdrop ?? [])]
import { SOURCES } from './sources'
import { armPath, findSword, fromFingertip, SWORDS, swordRoutineId } from './liumai'

describe('routine data', () => {
  test('every point referenced by a routine exists', () => {
    const ids = ROUTINES.flatMap((r) => [r.prepare, ...r.cycle, r.close]).flatMap((s) => s.points)
    ids.forEach((id) => expect(ACUPOINTS.has(id), id).toBe(true))
  })

  test('小周天: rise on inhale, brief hold, 百會 swirl with natural breath, descend on exhale', () => {
    const [rise, hold, swirl, descend] = ROUTINES[0].cycle
    expect(hold).toMatchObject({ phase: 'hold', points: ['baihui'] })
    expect(swirl).toMatchObject({ phase: 'circle', points: ['baihui'], swirl: true })
    expect(rise.phase).toBe('inhale')
    expect(rise.points.at(-1)).toBe('baihui')
    expect(descend.phase).toBe('exhale')
    expect(descend.points[0]).toBe('baihui')
    expect(descend.points.at(-1)).toBe(rise.points[0])
  })

  test('every point a routine uses is drawn in that routine’s view', () => {
    ROUTINES.forEach((r) =>
      stepsOf(r)
        .flatMap((s) => s.points)
        .forEach((id) => expect(() => pointIn(id, r.view), `${r.id}: ${id}`).not.toThrow()),
    )
  })

  test('step ids are unique within a routine (paths are keyed by them)', () => {
    ROUTINES.forEach((r) => {
      const ids = [r.prepare, ...r.cycle, r.close].map((s) => s.id)
      expect(new Set(ids).size, r.id).toBe(ids.length)
    })
  })

  test('mirrored paths only appear on the front figure', () => {
    ROUTINES.filter((r) => r.view === 'side').forEach((r) =>
      stepsOf(r).forEach((s) => expect(s.mirror, `${r.id}/${s.id}`).toBeFalsy()),
    )
  })

  test.each([BM2_BELT_ARMS, BM3_LEGS])('$id is one continuous loop: each breath starts where the last ended', (r) => {
    r.cycle.forEach((s, i) => {
      const next = r.cycle[(i + 1) % r.cycle.length]
      expect(next.points[0], `${s.id} → ${next.id}`).toBe(s.points.at(-1))
    })
  })

  test('八脈 alternates inhale and exhale (no breath hold)', () => {
    BA_MAI_STAGES.forEach((r) =>
      r.cycle.forEach((s, i) => expect(s.phase, `${r.id}/${s.id}`).toBe(i % 2 === 0 ? 'inhale' : 'exhale')),
    )
  })

  test('stage 2 reaches Laogong on the exhale; stage 3 reaches Yongquan on the exhale', () => {
    expect(BM2_BELT_ARMS.cycle[1]).toMatchObject({ phase: 'exhale', mirror: true })
    expect(BM2_BELT_ARMS.cycle[1].points.at(-1)).toBe('laogong')
    expect(BM3_LEGS.cycle[1].points.at(-1)).toBe('yongquan')
  })

  test('findRoutine and findCourse fall back to 小周天 for unknown ids', () => {
    expect(findRoutine('bamai2')).toBe(BM2_BELT_ARMS)
    expect(findRoutine('nope')).toBe(XIAO_ZHOU_TIAN)
    expect(findRoutine(undefined)).toBe(XIAO_ZHOU_TIAN)
    expect(findCourse('bamai')).toBe(COURSES[1])
    expect(findCourse('nope')).toBe(COURSES[0])
  })

  test('pointIn throws for a point not drawn in that view; mirrorPoint reflects across the midline', () => {
    expect(() => pointIn('laogong', 'side')).toThrow(/no side-view/)
    expect(mirrorPoint({ x: 241, y: 352 })).toEqual({ x: 59, y: 352 })
  })

  test('getAcupoint throws for unknown ids', () => {
    expect(() => getAcupoint('nope')).toThrow(/Unknown acupoint/)
  })

  test('key points have bilingual location and effect', () => {
    ;[...ACUPOINTS.values()]
      .filter((p) => p.key)
      .forEach((p) => {
        expect(p.effect?.zh, p.id).toBeTruthy()
        expect(p.effect?.en, p.id).toBeTruthy()
      })
  })
})

describe('sources', () => {
  test('the guide’s 19 sources in order, linked ones use https', () => {
    expect(SOURCES.map((s) => s.id)).toEqual(Array.from({ length: 19 }, (_, i) => i + 1))
    SOURCES.filter((s) => s.url).forEach((s) => expect(s.url).toMatch(/^https:\/\//))
    expect(SOURCES.find((s) => s.title.startsWith('輕功'))?.url).toBe(
      'https://zh.wikipedia.org/zh-tw/%E8%BC%95%E5%8A%9F',
    )
  })
})

describe('六脈神劍', () => {
  test('six swords, one per fingertip point; every key point lies on its route and has a card', () => {
    expect(SWORDS).toHaveLength(6)
    expect(new Set(SWORDS.map((s) => s.pointId)).size).toBe(6)
    SWORDS.forEach((s) => {
      expect(s.keyPoints, s.id).toContain(s.pointId)
      expect(s.pathway, s.id).toContain(s.armStart)
      s.keyPoints.forEach((id) => {
        expect(s.pathway, `${s.id}: ${id}`).toContain(id)
        expect(getAcupoint(id).effect, id).toBeDefined()
      })
    })
  })

  test('yin channels flow chest → fingertip; yang channels fingertip → face', () => {
    SWORDS.forEach((s) => {
      const tipEnd = s.isYang ? s.pathway[0] : s.pathway.at(-1)
      expect(tipEnd, s.id).toBe(s.pointId)
    })
    expect(SWORDS.filter((s) => s.isYang).map((s) => s.pathway.at(-1))).toEqual(['yingxiang', 'sizhukong', 'tinggong'])
    expect(SWORDS.filter((s) => !s.isYang).map((s) => s.pathway[0])).toEqual(['zhongfu', 'tianchi', 'jiquan'])
  })

  test('traced from the fingertip; the arm path runs from chest or shoulder into the fingertip', () => {
    SWORDS.forEach((s) => {
      expect(fromFingertip(s)[0], s.id).toBe(s.pointId)
      const arm = armPath(s)
      expect(arm[0], s.id).toBe(s.armStart)
      expect(arm.at(-1), s.id).toBe(s.pointId)
    })
    expect(armPath(findSword('shangyang'))).toEqual(['jianyu', 'binao', 'quchi', 'shousanli', 'yangxi', 'hegu', 'shangyang'])
  })

  test('fingertip breathing: inhale along the arm into the tip, exhale on the tip, whole route lit and key points labelled', () => {
    SWORDS.forEach((s) => {
      const r = findRoutine(swordRoutineId(s))
      expect(r.view).toBe('arm')
      const [inhale, exhale] = r.cycle
      expect(inhale).toMatchObject({ phase: 'inhale', points: armPath(s) })
      expect(exhale).toMatchObject({ phase: 'exhale', points: [s.pointId] })
      expect(r.backdrop?.[0].points).toEqual(s.pathway)
      expect(r.labels).toEqual(expect.arrayContaining([...s.keyPoints]))
    })
  })

  test('findSword falls back to 少商', () => {
    expect(findSword('shaoze').id).toBe('shaoze')
    expect(findSword('nope').id).toBe('shaoshang')
    expect(findSword(undefined).id).toBe('shaoshang')
  })
})

test('every sword is linked to drawn nerves', async () => {
  const { NERVES, SWORD_NERVES } = await import('./nerves')
  const ids = new Set(NERVES.map((n) => n.id))
  SWORDS.forEach((s) => {
    expect(SWORD_NERVES[s.id]?.length, s.id).toBeGreaterThan(0)
    SWORD_NERVES[s.id].forEach((n) => expect(ids.has(n), `${s.id}: ${n}`).toBe(true))
  })
})
