import { describe, expect, test } from 'vitest'
import { findMeridian } from './meridians'
import { routineTitleKey } from './routines'
import { findSound, isSoundRoutineId, SET_BREATHS_EACH, SIX_SOUNDS, soundAtSetBreath, soundRoutineId, SOUNDS_SET_ID } from './sixSounds'

describe('峨眉六字訣 six healing sounds', () => {
  test('the guide’s six sounds and organs, in order', () => {
    expect(SIX_SOUNDS.map((s) => `${s.char}${s.organ}`)).toEqual([
      '噓liver',
      '呵heart',
      '呼spleen',
      '呬lung',
      '吹kidney',
      '嘻tripleBurner',
    ])
  })

  test('each sound’s channel belongs to its organ, and every text has both languages', () => {
    SIX_SOUNDS.forEach((s) => {
      expect(findMeridian(s.meridianId).organ, s.id).toBe(s.organ)
      ;[s.effect, s.mouth].forEach((x) => expect(x.zh && x.en, s.id).toBeTruthy())
    })
  })

  test('the full set moves to the next sound every few breaths', () => {
    expect(soundAtSetBreath(0).char).toBe('噓')
    expect(soundAtSetBreath(SET_BREATHS_EACH).char).toBe('呵')
    expect(soundAtSetBreath(6 * SET_BREATHS_EACH - 1).char).toBe('嘻')
    expect(soundAtSetBreath(99).char).toBe('嘻')
  })

  test('sessions are saved under route-safe ids that history can name', () => {
    expect(soundRoutineId('chui')).toBe('sound-chui')
    ;['sound-chui', 'sound-xu', SOUNDS_SET_ID].forEach((id) => {
      expect(isSoundRoutineId(id), id).toBe(true)
      expect(routineTitleKey(id), id).toBe('sounds.title')
    })
    expect(isSoundRoutineId('mer-lu')).toBe(false)
    expect(findSound('si')?.char).toBe('呬')
    expect(findSound('zz')).toBeUndefined()
  })
})
