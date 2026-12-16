import { describe, expect, test } from 'vitest'
import { XIAO_ZHOU_TIAN } from '../data/routines'
import { buildTimeline, sampleTimeline, stepDuration, swirlCircle } from './timeline'
import type { Routine, RoutineStep } from './types'

const step = (id: string, phase: RoutineStep['phase'], extra: Partial<RoutineStep> = {}): RoutineStep => ({
  id,
  phase,
  points: ['a', 'b'],
  color: 'neutral',
  captionKey: id,
  ...extra,
})

const routine: Routine = {
  id: 'test',
  titleKey: 'test',
  view: 'side',
  prepare: step('prep', 'prepare', { fixedSecs: 5 }),
  cycle: [step('in', 'inhale'), step('hold', 'hold'), step('out', 'exhale')],
  close: step('close', 'close', { fixedSecs: 3 }),
}

describe('stepDuration', () => {
  test('uses the breath ratio for breathing phases', () => {
    const ratio = { inhale: 4, hold: 2, exhale: 6 }
    expect(stepDuration(step('i', 'inhale'), ratio)).toBe(4)
    expect(stepDuration(step('h', 'hold'), ratio)).toBe(2)
    expect(stepDuration(step('e', 'exhale'), ratio)).toBe(6)
  })

  test('fixedSecs overrides the ratio', () => {
    expect(stepDuration(step('i', 'inhale', { fixedSecs: 9 }), { inhale: 4, hold: 2, exhale: 6 })).toBe(9)
  })
})

describe('百會 swirl', () => {
  test('lasts 3 / 6 / 9 circles each way at 1.2 s a circle, whatever the hold length', () => {
    const swirl = step('s', 'circle')
    const ratio = { inhale: 4, hold: 1, exhale: 6 }
    expect(stepDuration(swirl, ratio)).toBe(7.2)
    expect(stepDuration(swirl, ratio, 6)).toBe(14.4)
    expect(stepDuration(swirl, ratio, 9)).toBe(21.6)
  })

  test('with no hold (4-0-6) there is no swirl: the flow rises and goes straight down', () => {
    const tl = buildTimeline(XIAO_ZHOU_TIAN, { inhale: 4, hold: 0, exhale: 6 }, 1, 9)
    expect(tl.segments.map((s) => s.step.phase)).toEqual(['prepare', 'inhale', 'exhale', 'close'])
  })

  test('the swirl can be turned off even with a hold', () => {
    const tl = buildTimeline(XIAO_ZHOU_TIAN, { inhale: 4, hold: 2, exhale: 6 }, 1, 0)
    expect(tl.segments.map((s) => s.step.phase)).toEqual(['prepare', 'inhale', 'hold', 'exhale', 'close'])
  })

  test('with a hold, the brief hold comes before the swirl', () => {
    const tl = buildTimeline(XIAO_ZHOU_TIAN, { inhale: 4, hold: 2, exhale: 6 }, 1)
    expect(tl.segments.map((s) => s.step.phase)).toEqual(['prepare', 'inhale', 'hold', 'circle', 'exhale', 'close'])
  })
})

describe('buildTimeline', () => {
  test('lays out prepare, N cycles and close back to back', () => {
    const tl = buildTimeline(routine, { inhale: 4, hold: 2, exhale: 6 }, 2)

    expect(tl.segments.map((s) => s.step.id)).toEqual(['prep', 'in', 'hold', 'out', 'in', 'hold', 'out', 'close'])
    expect(tl.segments.map((s) => s.start)).toEqual([0, 5, 9, 11, 17, 21, 23, 29])
    expect(tl.segments.map((s) => s.cycle)).toEqual([-1, 0, 0, 0, 1, 1, 1, 2])
    expect(tl.total).toBe(32)
  })

  test('drops hold steps when hold is 0 (beginner mode)', () => {
    const tl = buildTimeline(routine, { inhale: 4, hold: 0, exhale: 6 }, 1)
    expect(tl.segments.map((s) => s.step.id)).toEqual(['prep', 'in', 'out', 'close'])
    expect(tl.total).toBe(18)
  })

  test('rejects invalid input', () => {
    expect(() => buildTimeline(routine, { inhale: 0, hold: 0, exhale: 6 }, 1)).toThrow()
    expect(() => buildTimeline(routine, { inhale: 4, hold: -1, exhale: 6 }, 1)).toThrow()
    expect(() => buildTimeline(routine, { inhale: 4, hold: 0, exhale: 6 }, 0)).toThrow()
  })
})

describe('sampleTimeline', () => {
  const tl = buildTimeline(routine, { inhale: 4, hold: 2, exhale: 6 }, 1)

  test('finds the segment and progress at a time', () => {
    const s = sampleTimeline(tl, 7) // inhale runs 5..9
    expect(s.segment.step.id).toBe('in')
    expect(s.progress).toBeCloseTo(0.5)
    expect(s.remaining).toBeCloseTo(2)
    expect(s.finished).toBe(false)
  })

  test('segment boundaries belong to the next segment', () => {
    expect(sampleTimeline(tl, 9).segment.step.id).toBe('hold')
  })

  test('clamps before start and after end', () => {
    expect(sampleTimeline(tl, -3).segmentIndex).toBe(0)
    const end = sampleTimeline(tl, 999)
    expect(end.segment.step.id).toBe('close')
    expect(end.progress).toBe(1)
    expect(end.remaining).toBe(0)
    expect(end.finished).toBe(true)
  })
})

test('swirlCircle counts N clockwise, then N counter-clockwise', () => {
  expect(swirlCircle(0, 3)).toEqual({ direction: 'cw', circle: 1 })
  expect(swirlCircle(0.2, 3)).toEqual({ direction: 'cw', circle: 2 })
  expect(swirlCircle(0.49, 3)).toEqual({ direction: 'cw', circle: 3 })
  expect(swirlCircle(0.5, 3)).toEqual({ direction: 'ccw', circle: 1 })
  expect(swirlCircle(1, 9)).toEqual({ direction: 'ccw', circle: 9 })
})
