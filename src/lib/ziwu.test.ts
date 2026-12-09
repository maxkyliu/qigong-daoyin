import { describe, expect, test } from 'vitest'
import { findMeridian } from '../data/meridians'
import { angleDelta, hourToAngle, meridianAtRotation, pointerAngle, rotationFor, slotCentre } from './ziwu'

describe('子午流注 wheel geometry', () => {
  test('midnight sits at the top, noon at the bottom, 15° an hour', () => {
    expect(hourToAngle(0)).toBe(0)
    expect(hourToAngle(6)).toBe(90)
    expect(hourToAngle(12)).toBe(180)
    expect(hourToAngle(-1)).toBe(345)
    expect(hourToAngle(24)).toBe(0)
  })

  test('each slot is centred on its middle hour: 子時 at the top, 午時 at the bottom', () => {
    expect(slotCentre(findMeridian('GB'))).toBe(0)
    expect(slotCentre(findMeridian('HT'))).toBe(180)
    expect(slotCentre(findMeridian('LU'))).toBe(60)
  })

  test('turning a slot to the pointer selects it, the short way round', () => {
    expect(rotationFor(findMeridian('LU'), 0)).toBe(-60)
    expect(meridianAtRotation(-60).id).toBe('LU')
    // from LR (−30) to GB (0) is +30, not −330
    expect(rotationFor(findMeridian('GB'), -30)).toBe(0)
    // keeps counting past a full turn instead of jumping back
    expect(rotationFor(findMeridian('GB'), -350)).toBe(-360)
    expect(meridianAtRotation(-360).id).toBe('GB')
    expect(meridianAtRotation(-74).id).toBe('LU') // anywhere inside the slot
    expect(meridianAtRotation(-76).id).toBe('LI')
  })

  test('pointer angles and angle differences', () => {
    expect(pointerAngle(0, -10)).toBe(0) // straight up
    expect(pointerAngle(10, 0)).toBe(90) // right
    expect(pointerAngle(0, 10)).toBe(180)
    expect(pointerAngle(-10, 0)).toBe(270)
    expect(angleDelta(350, 10)).toBe(20)
    expect(angleDelta(10, 350)).toBe(-20)
  })
})
