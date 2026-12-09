import { describe, expect, test } from 'vitest'
import { spinePose, rollShare } from '../lib/spinePose'
import { regionOf, VERTEBRAE, WARMUP, WARMUP_BEATS, WARMUP_TOTAL, warmupAt } from './yijinjing'

const sum = (xs: number[]) => xs.reduce((a, x) => a + x, 0)
const deg = (r: number) => (r * 180) / Math.PI

describe('易筋經 warm-up', () => {
  test('starts with 韋馱獻杵, includes the spinal twist the guide names, and closes with 一團和氣', () => {
    expect(WARMUP[0].name.zh).toBe('韋馱獻杵')
    expect(WARMUP.some((m) => m.action === 'twist')).toBe(true)
    expect(WARMUP.at(-1)?.id).toBe('heqi')
    WARMUP.forEach((m) => [m.name, m.how, m.intoCue, m.backCue].forEach((x) => expect(x.zh && x.en, m.id).toBeTruthy()))
  })

  test('24 vertebrae: 7 cervical, 12 thoracic, 5 lumbar', () => {
    expect(VERTEBRAE).toHaveLength(24)
    expect([VERTEBRAE[0], VERTEBRAE[6], VERTEBRAE[7], VERTEBRAE[18], VERTEBRAE[23]]).toEqual(['C1', 'C7', 'T1', 'T12', 'L5'])
    expect(VERTEBRAE.map((_, i) => regionOf(i)).filter((r) => r === 'thoracic')).toHaveLength(12)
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

describe('spine pose', () => {
  const weights = { cervical: 0.5, thoracic: 1, lumbar: 0.35 }

  test('the twist adds up to 70° at the full move, mostly in the mid-back, mirrored on the other side', () => {
    const left = spinePose('twist', weights, 1, 1)
    expect(deg(sum(left.map((p) => p.twist)))).toBeCloseTo(70)
    expect(left[10].twist).toBeGreaterThan(left[2].twist) // T4 turns more than C3
    expect(left[10].twist).toBeGreaterThan(left[21].twist) // …and more than L3
    expect(spinePose('twist', weights, 1, -1)[10].twist).toBeCloseTo(-left[10].twist)
    expect(sum(spinePose('twist', weights, 0).map((p) => p.twist))).toBe(0)
  })

  test('the bow rolls down from the neck: halfway, the neck has bent and the lower back has not', () => {
    expect(rollShare(0, 0.5)).toBe(1)
    expect(rollShare(23, 0.5)).toBe(0)
    const half = spinePose('bow', { cervical: 1, thoracic: 1, lumbar: 1 }, 0.5)
    expect(half[0].bow).toBeGreaterThan(0)
    expect(half[23].bow).toBe(0)
    expect(half[0].glow).toBeGreaterThan(half[23].glow)
    expect(deg(sum(spinePose('bow', { cervical: 1, thoracic: 1, lumbar: 1 }, 1).map((p) => p.bow)))).toBeCloseTo(95)
  })

  test('holding the sky lengthens the spine; the worked region glows brightest', () => {
    const up = spinePose('lengthen', { cervical: 0.6, thoracic: 1, lumbar: 0.8 }, 1)
    expect(up[10].stretch).toBeCloseTo(1.14)
    expect(up[10].glow).toBeGreaterThan(up[2].glow)
    expect(spinePose('lengthen', { cervical: 0.6, thoracic: 1, lumbar: 0.8 }, 0)[10].stretch).toBe(1)
  })
})
