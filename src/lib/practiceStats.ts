import type { SessionRecord } from './settings'

export interface PracticeStats {
  readonly total: number
  /** Sessions in the last 7 days, today included. */
  readonly thisWeek: number
  /** Consecutive days practised, ending today (or yesterday, if today is not done yet). */
  readonly streak: number
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Local calendar day, e.g. "2026-12-07". */
const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function practiceStats(history: readonly SessionRecord[], now: Date = new Date()): PracticeStats {
  const days = new Set(history.map((r) => dayKey(new Date(r.endedAt))))
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const start = days.has(dayKey(today)) ? today : new Date(today.getTime() - DAY_MS)
  let streak = 0
  for (let d = start; days.has(dayKey(d)); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)) streak++
  const weekStart = today.getTime() - 6 * DAY_MS
  return {
    total: history.length,
    thisWeek: history.filter((r) => Date.parse(r.endedAt) >= weekStart).length,
    streak,
  }
}
