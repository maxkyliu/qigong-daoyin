import { useCallback, useEffect, useRef, useState } from 'react'
import { levelFromSamples, smoothLevel } from '../lib/micLevel'

export type MicStatus = 'off' | 'starting' | 'on' | 'denied' | 'unsupported'

interface MicLevel {
  readonly status: MicStatus
  readonly start: () => Promise<void>
  readonly stop: () => void
  /** The voice level now, 0..1; 0 while the microphone is off. Call once per frame. */
  readonly read: () => number
}

interface Live {
  readonly stream: MediaStream
  readonly ctx: AudioContext
  readonly analyser: AnalyserNode
  readonly buffer: Float32Array<ArrayBuffer>
}

/**
 * Listens to the microphone to tell how loudly a sound is voiced. The audio is only
 * measured, on the device, frame by frame: nothing is recorded, kept or sent.
 */
export function useMicLevel(): MicLevel {
  const [status, setStatus] = useState<MicStatus>('off')
  const live = useRef<Live | null>(null)
  const level = useRef(0)

  const stop = useCallback(() => {
    live.current?.stream.getTracks().forEach((t) => t.stop())
    void live.current?.ctx.close()
    live.current = null
    level.current = 0
    setStatus('off')
  }, [])

  const start = useCallback(async () => {
    const Ctx = typeof window === 'undefined' ? undefined : window.AudioContext
    if (!navigator.mediaDevices?.getUserMedia || !Ctx) {
      setStatus('unsupported')
      return
    }
    setStatus('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false })
      const ctx = new Ctx()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      ctx.createMediaStreamSource(stream).connect(analyser)
      live.current = { stream, ctx, analyser, buffer: new Float32Array(analyser.fftSize) }
      setStatus('on')
    } catch (e) {
      setStatus(e instanceof DOMException && e.name === 'NotAllowedError' ? 'denied' : 'unsupported')
    }
  }, [])

  const read = useCallback(() => {
    const l = live.current
    if (!l) return 0
    l.analyser.getFloatTimeDomainData(l.buffer)
    level.current = smoothLevel(level.current, levelFromSamples(l.buffer))
    return level.current
  }, [])

  useEffect(() => stop, [stop])

  return { status, start, stop, read }
}
