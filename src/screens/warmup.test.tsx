import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { WARMUP_TOTAL } from '../data/yijinjing'
import { I18nProvider } from '../i18n/I18nProvider'
import { DEFAULT_SETTINGS } from '../lib/settings'
import type { VertebraPose } from '../lib/spinePose'
import { Warmup } from './Warmup'

vi.mock('../lib/device', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/device')>()),
  supportsWebGL: () => true,
}))
const pose = vi.fn<(p: readonly VertebraPose[]) => void>()
vi.mock('../components/Spine3D', async () => {
  const { useImperativeHandle } = await import('react')
  function FakeSpine3D({ ref }: { ref?: React.Ref<unknown> }) {
    useImperativeHandle(ref, () => ({ pose }))
    return <div data-testid="spine3d" />
  }
  return { default: FakeSpine3D }
})

const QUIET = { ...DEFAULT_SETTINGS, sound: false, vibration: false, voice: false }

const renderWarmup = () => {
  const onFinish = vi.fn()
  const onOrbit = vi.fn()
  render(
    <I18nProvider lang="zh-Hant">
      <Warmup settings={QUIET} onFinish={onFinish} onOrbit={onOrbit} onBack={vi.fn()} />
    </I18nProvider>,
  )
  return { onFinish, onOrbit }
}

const sum = (xs: number[]) => xs.reduce((a, x) => a + x, 0)

describe('易筋經 warm-up screen', () => {
  beforeEach(() => {
    pose.mockClear()
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  })
  afterEach(() => vi.useRealTimers())

  test('lists the six moves, with the cautions on the bending ones', () => {
    renderWarmup()
    const moves = within(screen.getByRole('list', { name: '暖身動作' })).getAllByRole('listitem')
    expect(moves).toHaveLength(6)
    expect(moves[0]).toHaveTextContent('韋馱獻杵')
    expect(moves[2]).toHaveTextContent('九鬼拔馬刀（扭轉脊柱）')
    expect(moves[2]).toHaveTextContent('腰部不要硬扭')
    expect(moves[4]).toHaveTextContent('高血壓')
  })

  test('tapping a move shows its pose on the spine before starting', async () => {
    renderWarmup()
    await screen.findByTestId('spine3d')
    fireEvent.click(screen.getByRole('button', { name: /九鬼拔馬刀/ }))
    const twist = sum((pose.mock.lastCall?.[0] ?? []).map((p) => p.twist))
    expect((twist * 180) / Math.PI).toBeCloseTo(70)
  })

  test('runs the moves in turn with breath cues, and turns change sides', async () => {
    renderWarmup()
    await screen.findByTestId('spine3d')
    fireEvent.click(screen.getByRole('button', { name: /開始暖身/ }))
    expect(screen.getByText('頭頂輕輕上領，脊柱一節節豎直。')).toBeInTheDocument()
    expect(screen.getByText('第 1 / 3 次')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(60_000 + 2_000)) // past 韋馱獻杵 and 托天, into the twist
    expect(screen.getByText('第 1 / 4 次 · 左')).toBeInTheDocument()
    expect(screen.getByText(/上身慢慢轉向後方/)).toBeInTheDocument()
    expect(sum(pose.mock.lastCall![0].map((p) => p.twist))).toBeGreaterThan(0)
    act(() => vi.advanceTimersByTime(10_000))
    expect(screen.getByText('第 2 / 4 次 · 右')).toBeInTheDocument()
    expect(sum(pose.mock.lastCall![0].map((p) => p.twist))).toBeLessThan(0)
  })

  test('at the end it is saved and leads on to the Orbit', async () => {
    const { onFinish, onOrbit } = renderWarmup()
    fireEvent.click(screen.getByRole('button', { name: /開始暖身/ }))
    act(() => vi.advanceTimersByTime(WARMUP_TOTAL * 1000 + 500))
    expect(onFinish).toHaveBeenCalledWith(6)
    expect(screen.getByRole('status')).toHaveTextContent('骨正筋柔，氣血自流。')
    fireEvent.click(screen.getByRole('button', { name: '接著練小周天' }))
    expect(onOrbit).toHaveBeenCalled()
  })

  test('stopping during the first move saves nothing', () => {
    const { onFinish } = renderWarmup()
    fireEvent.click(screen.getByRole('button', { name: /開始暖身/ }))
    act(() => vi.advanceTimersByTime(8_000))
    fireEvent.click(screen.getByRole('button', { name: '結束' }))
    expect(onFinish).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /開始暖身/ })).toBeInTheDocument()
  })
})
