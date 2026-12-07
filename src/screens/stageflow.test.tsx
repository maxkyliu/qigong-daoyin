import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { BM1_AXIS, BM2_BELT_ARMS } from '../data/routines-bamai'
import { buildTimeline } from '../engine/timeline'
import { I18nProvider } from '../i18n/I18nProvider'
import { DEFAULT_SETTINGS } from '../lib/settings'
import { StageFlow, TRANSITION_MS } from './StageFlow'

const settings = { ...DEFAULT_SETTINGS, sound: false, vibration: false, lang: 'en' as const, cycles: 1 }
const renderFlow = (onFinish = vi.fn(), onExit = vi.fn()) =>
  render(
    <I18nProvider lang="en">
      <StageFlow stages={[BM1_AXIS, BM2_BELT_ARMS]} settings={settings} onFinish={onFinish} onExit={onExit} />
    </I18nProvider>,
  )

afterEach(() => vi.useRealTimers())

describe('timeline options', () => {
  test('a continuous run can skip the preparation or the closing', () => {
    const ratio = { inhale: 4, hold: 0, exhale: 6 }
    const phases = (opts: { prepare?: boolean; close?: boolean }) =>
      buildTimeline(BM1_AXIS, ratio, 1, 3, opts).segments.map((s) => s.step.phase)
    expect(phases({})).toEqual(['prepare', 'inhale', 'exhale', 'close'])
    expect(phases({ prepare: false })).toEqual(['inhale', 'exhale', 'close'])
    expect(phases({ close: false })).toEqual(['prepare', 'inhale', 'exhale'])
  })
})

describe('StageFlow', () => {
  test('plays the stages in turn with a transition card, then reports the total cycles', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] })
    const onFinish = vi.fn()
    renderFlow(onFinish)
    expect(screen.getByRole('heading', { name: /1\/2.*Eight Meridians 1/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(12_000 + 10_000 + 200)) // prepare + one up-and-down loop; no closing
    expect(screen.getByRole('status')).toHaveTextContent('Stage 2 of 2')
    expect(screen.getByRole('heading', { name: /2\/2.*Eight Meridians 2/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument() // waits during the transition

    act(() => vi.advanceTimersByTime(TRANSITION_MS + 100))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start' })).not.toBeInTheDocument() // started by itself

    act(() => vi.advanceTimersByTime(20_000 + 12_000 + 500)) // one stage-2 cycle + the closing
    expect(onFinish).toHaveBeenCalledWith(2)
  })

  test('going back before any cycle leaves without saving', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] })
    const onFinish = vi.fn()
    const onExit = vi.fn()
    renderFlow(onFinish, onExit)
    fireEvent.click(screen.getByRole('button', { name: /Back/ }))
    expect(onExit).toHaveBeenCalled()
    expect(onFinish).not.toHaveBeenCalled()
  })
})
