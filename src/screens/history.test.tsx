import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { yTicks } from '../lib/chartScale'
import { practiceStats } from '../lib/practiceStats'
import { pulsePairs, type PulseRecord } from '../lib/pulseHistory'
import { History } from './History'

const rec = (at: string, moment: 'before' | 'after', bpm: number, rmssd: number): PulseRecord => ({ at, moment, bpm, rmssd })

beforeEach(() => localStorage.clear())

describe('pulsePairs', () => {
  test('pairs each "after" with the latest unused "before" shortly ahead of it', () => {
    const pairs = pulsePairs([
      rec('2026-12-05T09:00:00Z', 'before', 80, 30),
      rec('2026-12-05T09:20:00Z', 'after', 72, 40),
      rec('2026-12-06T09:00:00Z', 'after', 70, 41), // no "before" that day
      rec('2026-12-07T08:00:00Z', 'before', 79, 28),
      rec('2026-12-07T08:10:00Z', 'before', 77, 29), // the later one counts
      rec('2026-12-07T08:30:00Z', 'after', 69, 45),
    ])
    expect(pairs.map((p) => [p.before.bpm, p.after.bpm])).toEqual([
      [80, 72],
      [77, 69],
    ])
  })
})

describe('practiceStats', () => {
  const now = new Date(2026, 11, 7, 20, 0)
  const at = (d: number, h = 9) => ({ endedAt: new Date(2026, 11, d, h).toISOString(), cycles: 9, feelings: [] })

  test('counts the last 7 days and the run of consecutive days', () => {
    const s = practiceStats([at(0), at(5), at(6), at(7), at(7, 18)], now)
    expect(s).toEqual({ total: 5, thisWeek: 4, streak: 3 })
  })

  test('a streak still counts if today is not done yet', () => {
    expect(practiceStats([at(5), at(6)], now).streak).toBe(2)
    expect(practiceStats([at(4)], now).streak).toBe(0)
  })
})

test('yTicks gives round steps covering the data', () => {
  const ticks = yTicks([68, 81])
  expect(ticks[0]).toBeLessThanOrEqual(68)
  expect(ticks.at(-1)).toBeGreaterThanOrEqual(81)
  expect(ticks[1] - ticks[0]).toBe(5)
})

describe('History screen', () => {
  const renderHistory = (history = [] as { endedAt: string; routineId?: string; cycles: number; feelings: string[] }[]) => {
    const onPulse = vi.fn()
    render(
      <I18nProvider lang="en">
        <History history={history} onPulse={onPulse} onBack={vi.fn()} />
      </I18nProvider>,
    )
    return onPulse
  }

  test('empty: points to the pulse check', () => {
    const onPulse = renderHistory()
    expect(screen.getByText(/No before-and-after readings yet/)).toBeInTheDocument()
    expect(screen.getByText(/after your first practice/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Measure pulse' }))
    expect(onPulse).toHaveBeenCalled()
  })

  test('charts heart rate and RMSSD per session and lists sessions with their routine', () => {
    localStorage.setItem(
      'qigong.pulse.v1',
      JSON.stringify([
        rec('2026-12-05T09:00:00Z', 'before', 80, 30),
        rec('2026-12-05T09:20:00Z', 'after', 72, 40),
        rec('2026-12-07T08:00:00Z', 'before', 78, 28),
        rec('2026-12-07T08:30:00Z', 'after', 69, 45),
      ]),
    )
    renderHistory([
      { endedAt: '2026-12-05T09:15:00Z', routineId: 'bamai2', cycles: 9, feelings: ['warm'] },
      { endedAt: '2026-12-07T08:25:00Z', routineId: 'bamai-flow', cycles: 3, feelings: [] },
    ])
    expect(screen.getByRole('img', { name: /Heart-rate variability: .*30→40/ })).toBeInTheDocument()
    expect(document.querySelectorAll('.dumbbell__col')).toHaveLength(4) // 2 sessions × 2 charts
    expect(screen.getByText(/heart rate 78 → 69 bpm, RMSSD 28 → 45 ms/)).toBeInTheDocument() // latest by default

    fireEvent.click(document.querySelectorAll('.dumbbell__col')[0])
    expect(screen.getByText(/heart rate 80 → 72 bpm/)).toBeInTheDocument()

    const rows = screen.getAllByRole('row')
    expect(rows[1]).toHaveTextContent('Eight Meridians · all four stages')
    expect(rows[2]).toHaveTextContent('Eight Meridians 2')
    expect(rows[2]).toHaveTextContent('Warmth')
  })
})
