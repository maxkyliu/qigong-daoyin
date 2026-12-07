import type { ChineseVoice } from './settings'
import type { Phase } from '../engine/types'

/* Phone-practice helpers. Each one degrades silently when the browser lacks the API
   (iOS Safari has no Vibration API; older browsers lack Wake Lock). */

let audioCtx: AudioContext | null = null

/** Must be called from a user gesture (e.g. the Start button) so iOS allows audio. */
export function unlockAudio(): void {
  if (typeof AudioContext === 'undefined') return
  audioCtx ??= new AudioContext()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
}

interface Tone {
  readonly from: number
  readonly to: number
  readonly secs: number
  readonly gain: number
}

const TONES: Record<Phase, readonly Tone[]> = {
  // singing-bowl-like: two soft partials, long decay
  prepare: [
    { from: 220, to: 220, secs: 3.5, gain: 0.16 },
    { from: 660, to: 660, secs: 2.5, gain: 0.05 },
  ],
  close: [
    { from: 196, to: 196, secs: 4, gain: 0.16 },
    { from: 588, to: 588, secs: 3, gain: 0.05 },
  ],
  inhale: [{ from: 330, to: 440, secs: 1.4, gain: 0.12 }], // rising
  hold: [{ from: 523, to: 523, secs: 0.9, gain: 0.08 }],
  circle: [
    { from: 523, to: 523, secs: 1.6, gain: 0.07 },
    { from: 784, to: 784, secs: 1.2, gain: 0.03 },
  ],
  exhale: [{ from: 392, to: 262, secs: 1.8, gain: 0.12 }], // falling
}

export function chime(phase: Phase): void {
  const ctx = audioCtx
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  TONES[phase].forEach((tone) => {
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(tone.from, now)
    osc.frequency.exponentialRampToValueAtTime(tone.to, now + tone.secs * 0.8)
    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.exponentialRampToValueAtTime(tone.gain, now + 0.08)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + tone.secs)
    osc.connect(amp).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + tone.secs + 0.05)
  })
}

const VIBRATION: Record<Phase, number[]> = {
  prepare: [60],
  inhale: [40],
  hold: [20, 60, 20],
  circle: [20, 40, 20, 40, 20],
  exhale: [80],
  close: [60, 80, 60],
}

export function vibrate(phase: Phase): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(VIBRATION[phase])
}

type VoiceKind = 'en' | ChineseVoice

const VOICES: Record<VoiceKind, { readonly locale: string; readonly match: RegExp }> = {
  en: { locale: 'en-US', match: /^en/i },
  // devices report Cantonese as zh-HK, zh_HK or yue(-HK)
  yue: { locale: 'zh-HK', match: /^(yue|zh[-_]HK)/i },
  cmn: { locale: 'zh-TW', match: /^(cmn|zh[-_](TW|CN))/i },
}

/** Speaks a short prompt. Chinese text is read in Cantonese or Mandarin; falls back to the browser's default voice. */
export function speak(text: string, lang: 'zh-Hant' | 'en', chineseVoice: ChineseVoice = 'yue'): void {
  if (typeof speechSynthesis === 'undefined') return
  speechSynthesis.cancel()
  const kind: VoiceKind = lang === 'en' ? 'en' : chineseVoice
  const { locale, match } = VOICES[kind]
  const u = new SpeechSynthesisUtterance(text)
  u.lang = locale
  const voice = speechSynthesis.getVoices?.().find((v) => match.test(v.lang))
  if (voice) u.voice = voice
  u.rate = 0.85
  speechSynthesis.speak(u)
}

let wakeLock: WakeLockSentinel | null = null

export async function keepAwake(on: boolean): Promise<void> {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => {
        wakeLock = null
      })
    } else if (!on && wakeLock) {
      await wakeLock.release()
      wakeLock = null
    }
  } catch {
    wakeLock = null // denied (e.g. low battery mode): practice continues, screen may dim
  }
}

/** Whether the browser can draw 3D (WebGL). */
export function supportsWebGL(): boolean {
  if (typeof WebGLRenderingContext === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'))
  } catch {
    return false
  }
}

export function prefersReducedMotion(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
}
