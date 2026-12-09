import { describe, expect, test } from 'vitest'
import { WARMUP, WARMUP_BEATS, WARMUP_TOTAL, warmupAt } from './yijinjing'

const sum = (xs: number[]) => xs.reduce((a, x) => a + x, 0)

describe('易筋經 warm-up', () => {
  test('starts with 韋馱獻杵, includes the spinal twist the guide names, and closes with 一團和氣', () => {
    expect(WARMUP[0].name.zh).toBe('韋馱獻杵')
    expect(WARMUP.some((m) => m.action === 'twist')).toBe(true)
    expect(WARMUP.at(-1)?.id).toBe('heqi')
    WARMUP.forEach((m) => [m.name, m.how, m.intoCue, m.backCue].forEach((x) => expect(x.zh && x.en, m.id).toBeTruthy()))
  })

  test('every repetition is one breath into the move and one back; turns change sides', () => {
    expect(WARMUP_BEATS).toHaveLength(sum(WARMUP.map((m) => m.reps * 2)))
    expect(WARMUP_TOTAL).toBeGreaterThan(150)
    expect(WARMUP_TOTAL).toBeLessThan(260)
    const twist = WARMUP_BEATS.filter((b) => b.move.id === 'baDao' && b.isInto)
    expect(twist.map((b) => b.side)).toEqual([1, -1, 1, -1])
    expect(twist.every((b) => b.breath === 'exhale')).toBe(true) // turn on the out-breath
  })

  test('the body eases into the move and back out of it', () => {
    expect(warmupAt(0)).toMatchObject({ beatIndex: 0, amount: 0, secondsLeft: 5 })
    expect(warmupAt(5 - 0.001).amount).toBeCloseTo(1, 3)
    expect(warmupAt(7.5)).toMatchObject({ beatIndex: 1, amount: 0.5 })
    expect(warmupAt(9999).beat.move.id).toBe('heqi')
  })
})
