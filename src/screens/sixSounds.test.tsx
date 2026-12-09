import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { DEFAULT_SETTINGS } from '../lib/settings'
import { SixSounds } from './SixSounds'

vi.mock('../lib/device', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/device')>()),
  supportsWebGL: () => true,
}))
const breathe = vi.fn()
vi.mock('../components/Meridians3D', async () => {
  const { useImperativeHandle } = await import('react')
  function FakeMeridians3D({ selectedId, ref }: { selectedId: string; ref?: React.Ref<unknown> }) {
    useImperativeHandle(ref, () => ({ breathe }))
    return <div data-testid="meridians3d" data-selected={selectedId} />
  }
  return { default: FakeMeridians3D }
})

const QUIET = { ...DEFAULT_SETTINGS, sound: false, vibration: false, voice: false }

const renderSounds = (props: Partial<Parameters<typeof SixSounds>[0]> = {}) => {
  const onFinish = vi.fn()
  render(
    <I18nProvider lang="zh-Hant">
      <SixSounds settings={QUIET} onFinish={onFinish} onBack={vi.fn()} {...props} />
    </I18nProvider>,
  )
  return { onFinish }
}

const chip = (char: string) =>
  within(screen.getByRole('group', { name: '選擇一個字' })).getByRole('button', { name: new RegExp(char) })
const figure = async () => screen.findByTestId('meridians3d')

describe('峨眉六字訣 screen', () => {
  beforeEach(() => {
    breathe.mockClear()
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('opens on 噓 (liver); picking 吹 shows the kidney, its effect and mouth shape', async () => {
    renderSounds()
    expect(screen.getByRole('heading', { level: 2, name: /噓 xū · 肝/ })).toBeInTheDocument()
    expect((await figure()).dataset.selected).toBe('LR')
    fireEvent.click(chip('吹'))
    expect(screen.getByRole('heading', { level: 2, name: /吹 chuī · 腎/ })).toBeInTheDocument()
    expect(screen.getByText('滋陰補腎、引火歸元。')).toBeInTheDocument()
    expect(screen.getByText(/舌頭後收/)).toBeInTheDocument()
    expect((await figure()).dataset.selected).toBe('KI')
  })

  test('one sound: six breaths, the organ ripples on each out-breath, then the session is saved', async () => {
    const { onFinish } = renderSounds({ initialId: 'he' })
    await figure()
    fireEvent.click(screen.getByRole('button', { name: /練「呵」字/ }))
    expect(screen.getByText('用鼻子慢慢吸氣，嘴巴輕閉。')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(5_000))
    expect(screen.getByText('輕聲吐出「呵」音，慢慢把氣呼盡。')).toBeInTheDocument()
    expect(breathe).toHaveBeenLastCalledWith(expect.objectContaining({ phase: 'exhale', ripple: 1 }))
    act(() => vi.advanceTimersByTime(70_000))
    expect(onFinish).toHaveBeenCalledWith('sound-he', 6)
    expect(breathe).toHaveBeenLastCalledWith(null)
  })

  test('the full set moves through the six organs in order', async () => {
    const { onFinish } = renderSounds()
    fireEvent.click(screen.getByRole('button', { name: /開始全套/ }))
    expect((await figure()).dataset.selected).toBe('LR')
    act(() => vi.advanceTimersByTime(3 * 12_000 + 500)) // three breaths of 噓
    expect(screen.getByText('第 4 / 18 次')).toBeInTheDocument()
    expect((await figure()).dataset.selected).toBe('HT')
    act(() => vi.advanceTimersByTime(12 * 12_000)) // 呼, 呬, 吹, 嘻 ×3
    expect((await figure()).dataset.selected).toBe('TE')
    fireEvent.click(screen.getByRole('button', { name: '結束' }))
    expect(onFinish).toHaveBeenCalledWith('sounds-all', 15)
  })

  test('picking another sound mid-session cancels it without saving', () => {
    const { onFinish } = renderSounds()
    fireEvent.click(screen.getByRole('button', { name: /練「噓」字/ }))
    act(() => vi.advanceTimersByTime(30_000))
    fireEvent.click(chip('嘻'))
    expect(screen.queryByText(/第 \d \/ 6 次/)).not.toBeInTheDocument()
    expect(onFinish).not.toHaveBeenCalled()
  })

  /** A microphone that hears a steady sound at `amplitude`. */
  function stubAudio(amplitude: number) {
    class FakeAudioContext {
      createAnalyser = () => ({ fftSize: 1024, getFloatTimeDomainData: (buf: Float32Array) => buf.fill(amplitude) })
      createMediaStreamSource = () => ({ connect: vi.fn() })
      close = vi.fn().mockResolvedValue(undefined)
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)
  }

  test('with the microphone on, the ripples follow how loudly the sound is voiced', async () => {
    stubAudio(0.066) // about half volume
    const track = { stop: vi.fn() }
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [track] }) },
    })
    renderSounds()
    await figure()
    const toggle = screen.getByRole('button', { name: /用麥克風感應發聲/ })
    await act(async () => fireEvent.click(toggle))
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: /練「噓」字/ }))
    act(() => vi.advanceTimersByTime(6_000))
    const ripple = breathe.mock.lastCall?.[0]?.ripple as number
    expect(ripple).toBeGreaterThan(0.3)
    expect(ripple).toBeLessThan(0.7)
    fireEvent.click(toggle)
    expect(track.stop).toHaveBeenCalled() // the microphone is released straight away
  })

  test('the microphone is optional: a refusal is explained and the ripples keep to the breath', async () => {
    stubAudio(0)
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: { getUserMedia: vi.fn().mockRejectedValue(new DOMException('no', 'NotAllowedError')) },
    })
    renderSounds()
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /用麥克風感應發聲/ })))
    expect(screen.getByText(/沒有取得麥克風權限/)).toBeInTheDocument()
    expect(screen.getByText(/不會錄音、保存或上傳/)).toBeInTheDocument()
  })
})
