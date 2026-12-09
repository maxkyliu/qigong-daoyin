import { describe, expect, test } from 'vitest'
import { WARMUP } from '../data/yijinjing'
import { alongSpine, figurePose, FIGURE_H, FIGURE_W, rollStage } from './warmupPose'

const CENTRE = FIGURE_W / 2

describe('易筋經 figure poses', () => {
  test('韋馱獻杵: from arms down to palms together in front of the chest', () => {
    const ready = figurePose('weituo', 0)
    expect(ready.hands[0].y).toBeGreaterThan(ready.spine[0].y - 20) // hands down by the hips
    const full = figurePose('weituo', 1)
    expect(full.hands[0].x).toBeCloseTo(CENTRE, 0)
    expect(full.hands[1].x).toBeCloseTo(CENTRE, 0)
    expect(full.hands[0].y).toBeLessThan(full.spine[1].y) // above the middle of the back: chest height
  })

  test('掌托天門: the hands rise above the head and the spine lengthens', () => {
    const full = figurePose('tuotian', 1)
    const torso = (p: typeof full) => p.spine[0].y - p.spine.at(-1)!.y
    expect(Math.max(full.hands[0].y, full.hands[1].y)).toBeLessThan(full.head.y - full.headR)
    expect(torso(full)).toBeGreaterThan(torso(figurePose('tuotian', 0)))
    expect(full.face.y).toBeLessThan(0) // looking up at the hands
  })

  test('九鬼拔馬刀: the shoulders narrow as the body turns; the other side turns the other way', () => {
    const width = (p: ReturnType<typeof figurePose>) => Math.abs(p.shoulders[1].x - p.shoulders[0].x)
    expect(width(figurePose('baDao', 1))).toBeLessThan(width(figurePose('baDao', 0)) * 0.6)
    expect(figurePose('baDao', 1, 1).face.x).toBeGreaterThan(0)
    expect(figurePose('baDao', 1, -1).face.x).toBeLessThan(0)
    expect(figurePose('baDao', 1).isBehind).toEqual([true, true])
  })

  test('青龍探爪: the body bends to one side and the reaching hand goes up and over', () => {
    const left = figurePose('tanZhao', 1, 1)
    expect(left.head.x).toBeGreaterThan(CENTRE + 15)
    expect(left.hands[0].y).toBeLessThan(left.head.y)
    expect(left.hands[0].x).toBeGreaterThan(CENTRE)
    const right = figurePose('tanZhao', 1, -1)
    expect(right.head.x).toBeCloseTo(FIGURE_W - left.head.x)
  })

  test('打躬勢 is side-on and rolls down from the neck: halfway, the neck has bent but not the lower back', () => {
    expect(rollStage(0.5, 0, 0.4)).toBe(1)
    expect(rollStage(0.5, 0.6, 1)).toBe(0)
    const half = figurePose('dagong', 0.5)
    expect(half.view).toBe('side')
    const [hip, p1] = half.spine
    expect(p1.x).toBeCloseTo(hip.x) // lower back still upright
    const full = figurePose('dagong', 1)
    expect(full.head.y).toBeGreaterThan(full.spine[2].y) // head below the shoulders
    expect(full.head.x).toBeGreaterThan(full.spine[0].x) // folded forward
  })

  test('every pose stays inside the picture', () => {
    WARMUP.forEach((m) =>
      [0, 0.5, 1].forEach((a) =>
        ([1, -1] as const).forEach((side) => {
          const p = figurePose(m.id, a, side)
          ;[...p.spine, p.head, ...p.hands, ...p.elbows, ...p.feet].forEach((q) => {
            expect(q.x, `${m.id} ${a}`).toBeGreaterThan(0)
            expect(q.x, `${m.id} ${a}`).toBeLessThan(FIGURE_W)
            expect(q.y, `${m.id} ${a}`).toBeGreaterThan(0)
            expect(q.y, `${m.id} ${a}`).toBeLessThan(FIGURE_H)
          })
        }),
      ),
    )
  })

  test('the breath light runs from the pelvis to the neck', () => {
    const { spine } = figurePose('weituo', 0)
    expect(alongSpine(spine, 0)).toEqual(spine[0])
    expect(alongSpine(spine, 1).y).toBeCloseTo(spine.at(-1)!.y)
    expect(alongSpine(spine, 0.5).y).toBeCloseTo((spine[0].y + spine.at(-1)!.y) / 2, 0)
  })
})
