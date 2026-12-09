import { SWIRL_CIRCLE_OPTIONS, type SwirlCircles } from '../engine/timeline'
import { isPracticeStyle, type PracticeStyle } from '../data/styles'
import type { BreathRatio } from '../engine/types'
import { DEFAULT_LANG, isLang, type Lang } from '../i18n/translate'

export const LIMITS = {
  breathMin: 1,
  breathMax: 12,
  holdMax: 10,
  cyclesMin: 1,
  cyclesMax: 36,
} as const

/** Spoken Chinese for voice prompts: Cantonese (粵語) or Mandarin (國語). */
export type ChineseVoice = 'yue' | 'cmn'

export interface Settings {
  readonly lang: Lang
  readonly ratio: BreathRatio
  readonly cycles: number
  /** 百會 circles each way in 小周天. */
  readonly swirlCircles: SwirlCircles
  readonly sound: boolean
  readonly voice: boolean
  readonly chineseVoice: ChineseVoice
  readonly vibration: boolean
  /** 門派 style of the flow visuals (spec §6.1). */
  readonly style: PracticeStyle
  readonly safetyAccepted: boolean
}

export interface SessionRecord {
  readonly endedAt: string
  /** Which routine or stage was practised; absent in records made before it was tracked. */
  readonly routineId?: string
  readonly cycles: number
  readonly feelings: readonly string[]
}

export const DEFAULT_SETTINGS: Settings = {
  lang: DEFAULT_LANG,
  ratio: { inhale: 4, hold: 0, exhale: 6 },
  cycles: 9,
  swirlCircles: 3,
  sound: true,
  voice: false,
  chineseVoice: 'yue',
  vibration: true,
  style: 'classic',
  safetyAccepted: false,
}

const SETTINGS_KEY = 'qigong.settings.v1'
const ROUTINE_ID = /^[a-z0-9-]{1,32}$/
const HISTORY_KEY = 'qigong.history.v1'
const HISTORY_MAX = 100

const clampInt = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback

const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback)

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

/** Validates untrusted (stored) data into a complete Settings object. */
export function parseSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return DEFAULT_SETTINGS
  const d = DEFAULT_SETTINGS
  const r = isRecord(raw.ratio) ? raw.ratio : {}
  return {
    lang: isLang(raw.lang) ? raw.lang : d.lang,
    ratio: {
      inhale: clampInt(r.inhale, LIMITS.breathMin, LIMITS.breathMax, d.ratio.inhale),
      hold: clampInt(r.hold, 0, LIMITS.holdMax, d.ratio.hold),
      exhale: clampInt(r.exhale, LIMITS.breathMin, LIMITS.breathMax, d.ratio.exhale),
    },
    cycles: clampInt(raw.cycles, LIMITS.cyclesMin, LIMITS.cyclesMax, d.cycles),
    swirlCircles: SWIRL_CIRCLE_OPTIONS.find((n) => n === raw.swirlCircles) ?? d.swirlCircles,
    sound: bool(raw.sound, d.sound),
    voice: bool(raw.voice, d.voice),
    chineseVoice: raw.chineseVoice === 'cmn' || raw.chineseVoice === 'yue' ? raw.chineseVoice : d.chineseVoice,
    vibration: bool(raw.vibration, d.vibration),
    style: isPracticeStyle(raw.style) ? raw.style : d.style,
    safetyAccepted: bool(raw.safetyAccepted, d.safetyAccepted),
  }
}

export function parseHistory(raw: unknown): SessionRecord[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isRecord)
    .filter((r) => typeof r.endedAt === 'string' && !Number.isNaN(Date.parse(r.endedAt)))
    .map((r) => ({
      endedAt: r.endedAt as string,
      ...(typeof r.routineId === 'string' && ROUTINE_ID.test(r.routineId) ? { routineId: r.routineId } : {}),
      cycles: clampInt(r.cycles, 0, LIMITS.cyclesMax, 0),
      feelings: Array.isArray(r.feelings) ? r.feelings.filter((f): f is string => typeof f === 'string') : [],
    }))
}

export function readJson(storage: Storage, key: string): unknown {
  try {
    const text = storage.getItem(key)
    return text === null ? undefined : JSON.parse(text)
  } catch {
    return undefined // corrupt or unavailable storage: fall back to defaults
  }
}

export function writeJson(storage: Storage, key: string, value: unknown): boolean {
  try {
    storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false // quota exceeded / private mode: the app keeps working without persistence
  }
}

export const loadSettings = (storage: Storage = localStorage): Settings => parseSettings(readJson(storage, SETTINGS_KEY))
export const saveSettings = (s: Settings, storage: Storage = localStorage): boolean => writeJson(storage, SETTINGS_KEY, s)
export const loadHistory = (storage: Storage = localStorage): SessionRecord[] => parseHistory(readJson(storage, HISTORY_KEY))

export function appendHistory(record: SessionRecord, storage: Storage = localStorage): SessionRecord[] {
  const next = [...loadHistory(storage), record].slice(-HISTORY_MAX)
  writeJson(storage, HISTORY_KEY, next)
  return next
}
