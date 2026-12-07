import { afterEach, describe, expect, test, vi } from 'vitest'
import { chime, keepAwake, prefersReducedMotion, speak, unlockAudio, vibrate } from './device'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('vibrate', () => {
  test('uses the Vibration API when present', () => {
    const fn = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { value: fn, configurable: true })
    vibrate('inhale')
    expect(fn).toHaveBeenCalledWith([40])
    Reflect.deleteProperty(navigator, 'vibrate')
  })

  test('does nothing without it (iOS Safari)', () => {
    expect(() => vibrate('exhale')).not.toThrow()
  })
})

describe('audio', () => {
  test('chime is a no-op before audio is unlocked', () => {
    expect(() => chime('inhale')).not.toThrow()
  })

  test('unlock + chime schedules oscillators', () => {
    const osc = {
      type: '',
      frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }
    const gain = { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() }
    osc.connect.mockReturnValue(gain)
    class FakeCtx {
      state = 'running'
      currentTime = 0
      destination = {}
      resume = vi.fn()
      createOscillator = () => osc
      createGain = () => gain
    }
    vi.stubGlobal('AudioContext', FakeCtx)
    unlockAudio()
    chime('prepare') // two partials
    expect(osc.start).toHaveBeenCalledTimes(2)
  })
})

describe('speak', () => {
  test('speaks Traditional Chinese, in Cantonese by default', () => {
    const spoken: SpeechSynthesisUtterance[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      lang = ''
      rate = 1
      text: string
      constructor(text: string) {
        this.text = text
      }
    })
    vi.stubGlobal('speechSynthesis', { cancel: vi.fn(), speak: (u: SpeechSynthesisUtterance) => spoken.push(u) })
    speak('吸氣', 'zh-Hant')
    expect(spoken[0].lang).toBe('zh-HK') // Cantonese by default
    expect(spoken[0].text).toBe('吸氣')
  })
})

describe('speak in Cantonese or Mandarin', () => {
  const stubSpeech = (voices: { lang: string; name: string }[]) => {
    const spoken: SpeechSynthesisUtterance[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      lang = ''
      rate = 1
      voice: unknown = null
      text: string
      constructor(text: string) {
        this.text = text
      }
    })
    vi.stubGlobal('speechSynthesis', {
      cancel: vi.fn(),
      getVoices: () => voices,
      speak: (u: SpeechSynthesisUtterance) => spoken.push(u),
    })
    return spoken
  }

  test('Cantonese picks a Hong Kong voice', () => {
    const spoken = stubSpeech([
      { lang: 'zh-TW', name: 'Meijia' },
      { lang: 'zh_HK', name: 'Sinji' },
    ])
    speak('吸氣', 'zh-Hant', 'yue')
    expect(spoken[0].lang).toBe('zh-HK')
    expect(spoken[0].voice).toMatchObject({ name: 'Sinji' })
  })

  test('Mandarin picks a Taiwan voice; no matching voice leaves the browser default', () => {
    const spoken = stubSpeech([{ lang: 'zh-TW', name: 'Meijia' }])
    speak('呼氣', 'zh-Hant', 'cmn')
    expect(spoken[0].voice).toMatchObject({ name: 'Meijia' })
    speak('呼氣', 'zh-Hant', 'yue')
    expect(spoken[1].lang).toBe('zh-HK')
    expect(spoken[1].voice).toBeNull()
  })
})

describe('keepAwake', () => {
  test('requests and releases a screen wake lock', async () => {
    const sentinel = { addEventListener: vi.fn(), release: vi.fn().mockResolvedValue(undefined) }
    const request = vi.fn().mockResolvedValue(sentinel)
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true })
    await keepAwake(true)
    expect(request).toHaveBeenCalledWith('screen')
    await keepAwake(false)
    expect(sentinel.release).toHaveBeenCalled()
    Reflect.deleteProperty(navigator, 'wakeLock')
  })

  test('swallows a denied request', async () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    })
    await expect(keepAwake(true)).resolves.toBeUndefined()
    Reflect.deleteProperty(navigator, 'wakeLock')
  })
})

test('prefersReducedMotion reads the media query', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  expect(prefersReducedMotion()).toBe(true)
})
