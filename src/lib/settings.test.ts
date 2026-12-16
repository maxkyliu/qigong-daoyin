import { beforeEach, describe, expect, test } from 'vitest'
import {
  DEFAULT_SETTINGS,
  appendHistory,
  loadHistory,
  loadSettings,
  parseHistory,
  parseSettings,
  saveSettings,
} from './settings'

describe('history routine', () => {
  test('keeps a valid routine id; drops a malformed one; old records stay valid', () => {
    const [a, b, c] = parseHistory([
      { endedAt: '2026-12-07T10:00:00Z', routineId: 'bamai3', cycles: 9, feelings: [] },
      { endedAt: '2026-12-07T10:00:00Z', routineId: '<script>', cycles: 9, feelings: [] },
      { endedAt: '2026-12-07T10:00:00Z', cycles: 9, feelings: [] },
    ])
    expect(a.routineId).toBe('bamai3')
    expect(b).not.toHaveProperty('routineId')
    expect(c).not.toHaveProperty('routineId')
  })
})

describe('parseSettings', () => {
  test('百會 circles: 3 by default, only 3 / 6 / 9 accepted', () => {
    expect(DEFAULT_SETTINGS.swirlCircles).toBe(3)
    expect(parseSettings({ swirlCircles: 9 }).swirlCircles).toBe(9)
    expect(parseSettings({ swirlCircles: 0 }).swirlCircles).toBe(0)
    expect(parseSettings({ swirlCircles: 7 }).swirlCircles).toBe(3)
    expect(parseSettings({ swirlCircles: '6' }).swirlCircles).toBe(3)
  })

  test('voice prompts default to Cantonese; only yue / cmn are accepted', () => {
    expect(DEFAULT_SETTINGS.chineseVoice).toBe('yue')
    expect(parseSettings({ chineseVoice: 'cmn' }).chineseVoice).toBe('cmn')
    expect(parseSettings({ chineseVoice: 'klingon' }).chineseVoice).toBe('yue')
  })

  test('defaults to Traditional Chinese and beginner rhythm', () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS)
    expect(DEFAULT_SETTINGS.lang).toBe('zh-Hant')
    expect(DEFAULT_SETTINGS.ratio.hold).toBe(0)
  })

  test('clamps out-of-range numbers and ignores bad types', () => {
    const s = parseSettings({ lang: 'fr', ratio: { inhale: 99, hold: -3, exhale: 'x' }, cycles: 0.4, sound: 'yes' })
    expect(s.lang).toBe('zh-Hant')
    expect(s.ratio).toEqual({ inhale: 12, hold: 0, exhale: 6 })
    expect(s.cycles).toBe(1)
    expect(s.sound).toBe(true)
  })

  test('keeps valid values', () => {
    const s = parseSettings({ ...DEFAULT_SETTINGS, lang: 'en', cycles: 18, voice: true })
    expect(s.lang).toBe('en')
    expect(s.cycles).toBe(18)
    expect(s.voice).toBe(true)
  })
})

describe('parseHistory', () => {
  test('drops malformed entries', () => {
    const h = parseHistory([
      { endedAt: '2026-12-06T10:00:00Z', cycles: 9, feelings: ['warm', 3] },
      { endedAt: 'not a date', cycles: 1 },
      'junk',
    ])
    expect(h).toEqual([{ endedAt: '2026-12-06T10:00:00Z', cycles: 9, feelings: ['warm'] }])
    expect(parseHistory({})).toEqual([])
  })
})

describe('storage round trip', () => {
  beforeEach(() => localStorage.clear())

  test('saves and loads settings', () => {
    saveSettings({ ...DEFAULT_SETTINGS, lang: 'en' })
    expect(loadSettings().lang).toBe('en')
  })

  test('survives corrupt JSON', () => {
    localStorage.setItem('qigong.settings.v1', '{nope')
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
  })

  test('appends history', () => {
    appendHistory({ endedAt: '2026-12-06T10:00:00Z', cycles: 3, feelings: [] })
    appendHistory({ endedAt: '2026-12-06T11:00:00Z', cycles: 9, feelings: ['relaxed'] })
    expect(loadHistory().map((r) => r.cycles)).toEqual([3, 9])
  })
})

describe('門派 style setting', () => {
  test('keeps a known style, and falls back to the app’s own for anything else', () => {
    expect(parseSettings({ style: 'emei' }).style).toBe('emei')
    expect(parseSettings({ style: 'kunlun' }).style).toBe('classic')
    expect(parseSettings({}).style).toBe('classic')
  })
})
