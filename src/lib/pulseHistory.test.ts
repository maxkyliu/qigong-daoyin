import { beforeEach, describe, expect, test } from 'vitest'
import { appendPulse, latestComparison, loadPulseHistory, parsePulseHistory, type PulseRecord } from './pulseHistory'

const rec = (at: string, moment: 'before' | 'after', bpm = 70, rmssd = 40): PulseRecord => ({ at, moment, bpm, rmssd })

beforeEach(() => localStorage.clear())

describe('pulse history', () => {
  test('keeps only well-formed readings', () => {
    const parsed = parsePulseHistory([
      rec('2026-12-07T10:00:00Z', 'before'),
      { at: 'nope', moment: 'before', bpm: 70, rmssd: 40 },
      { at: '2026-12-07T10:00:00Z', moment: 'during', bpm: 70, rmssd: 40 },
      { at: '2026-12-07T10:00:00Z', moment: 'after', bpm: 999, rmssd: 40 },
      'junk',
    ])
    expect(parsed).toHaveLength(1)
    expect(parsePulseHistory({})).toEqual([])
  })

  test('appends and persists, capped at 60 readings', () => {
    for (let i = 0; i < 65; i++) appendPulse(rec(new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(), 'before', 60 + (i % 20)))
    const stored = loadPulseHistory()
    expect(stored).toHaveLength(60)
    expect(stored[0].at).toBe(new Date(Date.UTC(2026, 0, 1, 0, 5)).toISOString())
  })

  test('compares the latest "after" with the "before" taken shortly ahead of it', () => {
    const history = [
      rec('2026-12-06T08:00:00Z', 'before', 80),
      rec('2026-12-07T09:00:00Z', 'before', 76, 30),
      rec('2026-12-07T09:30:00Z', 'after', 68, 45),
    ]
    expect(latestComparison(history)).toEqual({ before: history[1], after: history[2] })
  })

  test('no pair when the "before" is too old or missing', () => {
    expect(latestComparison([rec('2026-12-06T08:00:00Z', 'before'), rec('2026-12-07T09:30:00Z', 'after')])).toBeNull()
    expect(latestComparison([rec('2026-12-07T09:30:00Z', 'after')])).toBeNull()
    expect(latestComparison([rec('2026-12-07T09:30:00Z', 'before')])).toBeNull()
  })
})
