import { describe, expect, test } from 'vitest'
import { ACUPOINTS } from './acupoints'
import { BREATH_CARDS, CARD_TOTAL, cardMoment, cardRoutineId, isCardRoutineId, loopChannel, PARTNER, POINT_ALONG, pointReached, RIPPLE_SHELLS, rippleSpread, TRAIL_GAP, trailHead, trailPosition } from './meridianBreath'
import { MERIDIANS } from './meridians'
import { routineTitleKey } from './routines'

describe('臟腑導引 breathing cards', () => {
  test('every channel has a card whose start and end points are on that channel', () => {
    MERIDIANS.forEach((m) => {
      const c = BREATH_CARDS[m.id]
      expect(c.inhale.zh && c.inhale.en && c.exhale.zh && c.exhale.en, m.id).toBeTruthy()
      ;[c.fromPointId, c.toPointId].forEach((p) => {
        expect(ACUPOINTS.has(p), `${m.id}: ${p}`).toBe(true)
        expect(m.pointIds, m.id).toContain(p)
      })
    })
  })

  test('the rising breath carries the upward channels, the falling breath the downward ones', () => {
    MERIDIANS.forEach((m) => {
      const up = m.group === 'handYang' || m.group === 'footYin'
      expect(BREATH_CARDS[m.id].travel, m.id).toBe(up ? 'inhale' : 'exhale')
    })
  })

  test('six slow breaths, 4 s in and 6 s out', () => {
    expect(CARD_TOTAL).toBe(60)
    expect(cardMoment(0)).toMatchObject({ breath: 0, phase: 'inhale', progress: 0, secondsLeft: 4 })
    expect(cardMoment(5)).toMatchObject({ breath: 0, phase: 'exhale', secondsLeft: 5 })
    expect(cardMoment(5).progress).toBeCloseTo(1 / 6)
    expect(cardMoment(12)).toMatchObject({ breath: 1, phase: 'inhale', progress: 0.5 })
    expect(cardMoment(999)).toMatchObject({ breath: 5, phase: 'exhale' })
  })

  test('card sessions are saved under a route-safe id', () => {
    expect(cardRoutineId('LU')).toBe('mer-lu')
    expect(isCardRoutineId('mer-lu')).toBe(true)
    expect(isCardRoutineId('bamai1')).toBe(false)
    expect(isCardRoutineId(undefined)).toBe(false)
    expect(routineTitleKey('mer-lu')).toBe('mer.card.title') // history and Home name it
  })

  test('the 3D trail runs along the channel on the travelling breath and gathers at its end on the other', () => {
    const travel = { travel: 'exhale', phase: 'exhale' } as const
    expect(trailPosition({ ...travel, progress: 0 }, 0)).toBe(0)
    expect(trailPosition({ ...travel, progress: 1 }, 0)).toBeCloseTo(1)
    expect(trailPosition({ ...travel, progress: 0.5 }, 2)).toBeCloseTo(0.5 - 2 * TRAIL_GAP)
    expect(trailPosition({ ...travel, progress: 0 }, 3)).toBe(0) // never behind the start
    expect(trailPosition({ travel: 'exhale', phase: 'inhale', progress: 0.3 }, 0)).toBe(1)
  })

  test('sound ripples go out from the organ twice per out-breath, the shells evenly staggered', () => {
    expect(RIPPLE_SHELLS).toBe(2)
    expect(rippleSpread(0, 0)).toBe(0)
    expect(rippleSpread(0.25, 0)).toBeCloseTo(0.5)
    expect(rippleSpread(0, 1)).toBeCloseTo(0.5)
    expect(rippleSpread(0.5, 0)).toBeCloseTo(0) // the second wave starts
  })
})

describe('表裡 loop', () => {
  test('partners are mutual and travel on opposite breaths, so every breath carries the light', () => {
    MERIDIANS.forEach((m) => {
      const p = PARTNER[m.id]
      expect(PARTNER[p], m.id).toBe(m.id)
      expect(BREATH_CARDS[p].travel, m.id).not.toBe(BREATH_CARDS[m.id].travel)
      expect(loopChannel(m.id, BREATH_CARDS[m.id].travel)).toBe(m.id)
      expect(loopChannel(m.id, BREATH_CARDS[p].travel)).toBe(p)
    })
  })

  test('every key point has a place along its channel, in order from start to end', () => {
    MERIDIANS.forEach((m) => {
      const along = POINT_ALONG[m.id]
      expect(along, m.id).toHaveLength(m.pointIds.length)
      along.forEach((u, i) => {
        expect(u, m.id).toBeGreaterThanOrEqual(0)
        expect(u, m.id).toBeLessThanOrEqual(1)
        if (i > 0) expect(u, m.id).toBeGreaterThan(along[i - 1])
      })
    })
  })

  test('the point reached follows the light: none before the first, the last at the end', () => {
    expect(pointReached('ST', 0.1)).toBe(-1) // 乳中 sits partway down the channel
    expect(pointReached('ST', 0.21)).toBe(0)
    expect(pointReached('LU', 0.7)).toBe(1) // past 尺澤 at the elbow
    expect(pointReached('LU', 1)).toBe(5)
    expect(trailHead(0)).toBe(0)
    expect(trailHead(1)).toBeCloseTo(1)
  })

  test('in the loop the trail travels on both breaths instead of waiting at the end', () => {
    const oneWay = { travel: 'inhale', phase: 'exhale', progress: 0.5 } as const
    expect(trailPosition(oneWay, 0)).toBe(1)
    expect(trailPosition({ ...oneWay, channelId: 'BL' }, 0)).toBeCloseTo(0.5)
  })
})
