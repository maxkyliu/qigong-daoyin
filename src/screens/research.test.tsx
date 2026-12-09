import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { breathsPerMinute, EVIDENCE_LEVELS, RESEARCH } from '../data/research'
import { useCameraPulse, type CameraPulse } from '../hooks/useCameraPulse'
import { I18nProvider } from '../i18n/I18nProvider'
import type { Lang } from '../i18n/translate'
import { loadPulseHistory } from '../lib/pulseHistory'
import { Pulse } from './Pulse'
import { Research } from './Research'

const renderIn = (ui: ReactElement, lang: Lang = 'zh-Hant') => render(<I18nProvider lang={lang}>{ui}</I18nProvider>)

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('research data', () => {
  test('every claim is graded and sourced; every level has claims', () => {
    RESEARCH.forEach((c) => {
      expect(c.sources.length, c.id).toBeGreaterThan(0)
      c.sources.forEach((s) => s.url && expect(s.url, c.id).toMatch(/^https:\/\/doi\.org\//))
    })
    EVIDENCE_LEVELS.forEach((l) => expect(RESEARCH.some((c) => c.level === l), l).toBe(true))
    expect(new Set(RESEARCH.map((c) => c.id)).size).toBe(RESEARCH.length)
  })

  test('each practice topic in the app has its own sourced note', () => {
    const byId = new Map(RESEARCH.map((c) => [c.id, c]))
    ;['ziwu', 'zangfu', 'liuzijue', 'yijinjing', 'breath-hold-strain', 'soft-landing'].forEach((id) => {
      const c = byId.get(id)
      expect(c, id).toBeDefined()
      expect(c!.sources.every((s) => s.url), id).toBe(true)
      expect(c!.forYou, id).toBeDefined()
    })
    // traditional maps are not presented as proven
    expect(byId.get('ziwu')?.level).toBe('unproven')
    expect(byId.get('zangfu')?.level).toBe('unproven')
  })

  test('breaths per minute from the rhythm', () => {
    expect(breathsPerMinute({ inhale: 4, hold: 0, exhale: 6 })).toBe(6)
    expect(breathsPerMinute({ inhale: 4, hold: 2, exhale: 6 })).toBe(5)
    expect(breathsPerMinute({ inhale: 2, hold: 0, exhale: 3 })).toBe(12)
  })
})

describe('Research screen', () => {
  test('shows the pace, the three evidence levels with sources, and links to the pulse check', () => {
    const onPulse = vi.fn()
    renderIn(<Research ratio={{ inhale: 4, hold: 0, exhale: 6 }} onBack={vi.fn()} onPulse={onPulse} />)
    expect(screen.getByText(/共振呼吸/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '較確定' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '未證實／有爭議' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '穴位皮膚電阻較低、電容較高' })).toBeInTheDocument()
    screen.getAllByRole('link').forEach((a) => expect(a).toHaveAttribute('rel', 'noopener noreferrer'))
    fireEvent.click(screen.getByRole('button', { name: '開始量心率' }))
    expect(onPulse).toHaveBeenCalled()
  })

  test('opened at one note, it highlights that note and moves focus to it', () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    renderIn(<Research ratio={{ inhale: 4, hold: 0, exhale: 6 }} focus="liuzijue" onBack={vi.fn()} onPulse={vi.fn()} />)
    const note = screen.getByRole('article', { current: true })
    expect(note).toHaveAttribute('id', 'claim-liuzijue')
    expect(note).toHaveTextContent('六字訣能改善呼吸功能')
    expect(note).toHaveFocus()
    expect(scrollIntoView).toHaveBeenCalled()
  })

  test('a fast pace suggests slowing to about 6 a minute', () => {
    renderIn(<Research ratio={{ inhale: 2, hold: 0, exhale: 2 }} onBack={vi.fn()} onPulse={vi.fn()} />, 'en')
    expect(screen.getByText('15')).toBeInTheDocument()
    expect(screen.getByText(/adjust the inhale and exhale/)).toBeInTheDocument()
  })
})

const fakePulse = (over: Partial<CameraPulse>): (() => CameraPulse) => {
  const value: CameraPulse = {
    status: 'idle',
    progress: 0,
    isFingerOn: false,
    hasTorch: true,
    wave: [],
    result: null,
    start: vi.fn(),
    cancel: vi.fn(),
    ...over,
  }
  return () => value
}

describe('Pulse screen', () => {
  test('idle: tips and a start button', () => {
    const start = vi.fn()
    renderIn(<Pulse onBack={vi.fn()} usePulse={fakePulse({ start })} />, 'en')
    expect(screen.getByRole('radio', { name: 'Before practice' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Start (60 s)' }))
    expect(start).toHaveBeenCalled()
  })

  test('measuring: countdown, wave and a flash hint when there is no torch', () => {
    renderIn(
      <Pulse
        onBack={vi.fn()}
        usePulse={fakePulse({ status: 'measuring', progress: 0.5, isFingerOn: true, hasTorch: false, wave: [1, 3, 2, 4] })}
      />,
      'en',
    )
    expect(screen.getByText('Keep still: 30 s left')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
    expect(screen.getByText(/can't turn on the flash/)).toBeInTheDocument()
    expect(document.querySelector('.pulse-wave polyline')).not.toBeNull()
  })

  test('done after a recent "before": saves the reading as "after" and shows the change', () => {
    localStorage.setItem(
      'qigong.pulse.v1',
      JSON.stringify([{ at: new Date(Date.now() - 20 * 60_000).toISOString(), moment: 'before', bpm: 78, rmssd: 30 }]),
    )
    renderIn(
      <Pulse onBack={vi.fn()} usePulse={fakePulse({ status: 'done', result: { bpm: 70, rmssd: 42, intervals: 60 } })} />,
      'en',
    )
    expect(screen.getByRole('radio', { name: 'After practice' })).toHaveAttribute('aria-checked', 'true')
    expect(loadPulseHistory().at(-1)).toMatchObject({ moment: 'after', bpm: 70, rmssd: 42 })
    expect(screen.getByText(/78 → 70/)).toBeInTheDocument()
    expect(screen.getByText('-8')).toBeInTheDocument()
    expect(screen.getByText('+12')).toBeInTheDocument()
  })

  test('failure and permission messages', () => {
    const { unmount } = renderIn(<Pulse onBack={vi.fn()} usePulse={fakePulse({ status: 'denied' })} />, 'en')
    expect(screen.getByText(/Camera permission is needed/)).toBeInTheDocument()
    unmount()
    renderIn(<Pulse initialMoment="after" onBack={vi.fn()} usePulse={fakePulse({ status: 'failed' })} />, 'en')
    expect(screen.getByText(/wasn't steady enough/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Measure again' })).toBeInTheDocument()
  })
})

describe('useCameraPulse', () => {
  test('reports unsupported without a camera API', () => {
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: undefined })
    const { result } = renderHook(() => useCameraPulse())
    act(() => result.current.start())
    expect(result.current.status).toBe('unsupported')
  })

  test('reports a denied camera permission', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new DOMException('no', 'NotAllowedError'))
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia } })
    const { result } = renderHook(() => useCameraPulse())
    await act(async () => result.current.start())
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: false }))
    expect(result.current.status).toBe('denied')
  })
})

describe('useCameraPulse measuring loop', () => {
  afterEach(() => vi.useRealTimers())

  /** A fake camera: a fingertip-red frame whose red level dips once a second (60 bpm). */
  function stubCamera() {
    const stop = vi.fn()
    const track = { getCapabilities: () => ({ torch: true }), applyConstraints: vi.fn().mockResolvedValue(undefined), stop }
    const stream = { getVideoTracks: () => [track], getTracks: () => [track] }
    vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) } })
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const ctx = {
      drawImage: vi.fn(),
      getImageData: () => {
        const t = performance.now()
        const red = 200 - 4 * Math.exp(-((((t % 1000) - 500) / 70) ** 2))
        const data = new Uint8ClampedArray(32 * 24 * 4)
        for (let i = 0; i < data.length; i += 4) {
          data[i] = red
          data[i + 1] = 40
          data[i + 2] = 30
        }
        return { data }
      },
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
    return { stop, track }
  }

  test('a finger on the lens for 60 s gives a reading and releases the camera', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const { stop, track } = stubCamera()
    const { result } = renderHook(() => useCameraPulse())
    await act(async () => result.current.start())
    expect(result.current.status).toBe('measuring')
    expect(result.current.hasTorch).toBe(true)
    expect(track.applyConstraints).toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(10_000))
    expect(result.current.isFingerOn).toBe(true)
    expect(result.current.progress).toBeGreaterThan(0.1)
    expect(result.current.wave.length).toBeGreaterThan(10)

    act(() => vi.advanceTimersByTime(52_000))
    expect(result.current.status).toBe('done')
    expect(result.current.result?.bpm).toBe(60)
    expect(stop).toHaveBeenCalled()
  })

  test('cancel stops the camera and returns to idle', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const { stop } = stubCamera()
    const { result } = renderHook(() => useCameraPulse())
    await act(async () => result.current.start())
    act(() => vi.advanceTimersByTime(2_000))
    act(() => result.current.cancel())
    expect(result.current.status).toBe('idle')
    expect(stop).toHaveBeenCalled()
  })
})
