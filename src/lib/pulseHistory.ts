import { readJson, writeJson } from './settings'

export type PulseMoment = 'before' | 'after'

export interface PulseRecord {
  readonly at: string
  readonly moment: PulseMoment
  readonly bpm: number
  readonly rmssd: number
}

export interface PulseComparison {
  readonly before: PulseRecord
  readonly after: PulseRecord
}

const KEY = 'qigong.pulse.v1'
const MAX = 60
/** A before / after pair only counts if taken within this time of each other. */
const PAIR_WINDOW_MS = 3 * 60 * 60 * 1000

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

const inRange = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max

/** Validates stored data: anything malformed is dropped. */
export function parsePulseHistory(raw: unknown): PulseRecord[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isRecord).flatMap((r) =>
    typeof r.at === 'string' &&
    !Number.isNaN(Date.parse(r.at)) &&
    (r.moment === 'before' || r.moment === 'after') &&
    inRange(r.bpm, 30, 220) &&
    inRange(r.rmssd, 0, 500)
      ? [{ at: r.at, moment: r.moment, bpm: r.bpm, rmssd: r.rmssd }]
      : [],
  )
}

export const loadPulseHistory = (storage: Storage = localStorage): PulseRecord[] =>
  parsePulseHistory(readJson(storage, KEY))

export function appendPulse(record: PulseRecord, storage: Storage = localStorage): PulseRecord[] {
  const next = [...loadPulseHistory(storage), record].slice(-MAX)
  writeJson(storage, KEY, next)
  return next
}

/** The latest 'after' reading and the 'before' reading taken shortly ahead of it. */
export function latestComparison(history: readonly PulseRecord[]): PulseComparison | null {
  const afterIndex = history.findLastIndex((r) => r.moment === 'after')
  if (afterIndex < 0) return null
  const after = history[afterIndex]
  const before = history
    .slice(0, afterIndex)
    .findLast((r) => r.moment === 'before' && Date.parse(after.at) - Date.parse(r.at) <= PAIR_WINDOW_MS)
  return before ? { before, after } : null
}
