import { useCallback, useEffect, useRef, useState } from 'react'
import { detectBeats, isFingerOnLens, pulseStats, type PulseStats, type Sample } from '../lib/ppg'

export const MEASURE_MS = 60_000
/** Lifting the finger for longer than this restarts the count. */
const FINGER_GRACE_MS = 1500
const WAVE_MS = 5000
const FRAME_W = 32
const FRAME_H = 24

export type PulseStatus = 'idle' | 'starting' | 'measuring' | 'done' | 'failed' | 'denied' | 'unsupported'

export interface CameraPulse {
  readonly status: PulseStatus
  /** 0..1 progress through the measurement. */
  readonly progress: number
  readonly isFingerOn: boolean
  /** Whether the flash could be switched on (not possible in iOS Safari). */
  readonly hasTorch: boolean
  /** Recent red levels for the live wave, oldest first. */
  readonly wave: readonly number[]
  readonly result: PulseStats | null
  readonly start: () => void
  readonly cancel: () => void
}

interface TorchCapabilities extends MediaTrackCapabilities {
  torch?: boolean
}

async function openCamera(): Promise<{ stream: MediaStream; hasTorch: boolean }> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment', width: { ideal: 320 }, height: { ideal: 240 } },
    audio: false,
  })
  const [track] = stream.getVideoTracks()
  const caps = (track.getCapabilities?.() ?? {}) as TorchCapabilities
  if (!caps.torch) return { stream, hasTorch: false }
  try {
    await track.applyConstraints({ advanced: [{ torch: true } as MediaTrackConstraintSet] })
    return { stream, hasTorch: true }
  } catch {
    return { stream, hasTorch: false }
  }
}

/** Measures heart rate from a fingertip over the rear camera (60 s). */
export function useCameraPulse(): CameraPulse {
  const [status, setStatus] = useState<PulseStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [isFingerOn, setFingerOn] = useState(false)
  const [hasTorch, setHasTorch] = useState(false)
  const [wave, setWave] = useState<readonly number[]>([])
  const [result, setResult] = useState<PulseStats | null>(null)

  const stream = useRef<MediaStream | null>(null)
  const frame = useRef(0)

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }, [])

  useEffect(() => stop, [stop])

  const run = useCallback(
    (video: HTMLVideoElement) => {
      const canvas = document.createElement('canvas')
      canvas.width = FRAME_W
      canvas.height = FRAME_H
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        stop()
        setStatus('unsupported')
        return
      }
      let samples: Sample[] = []
      let startedAt = 0
      let lastFingerAt = 0

      const tick = (): void => {
        const now = performance.now()
        ctx.drawImage(video, 0, 0, FRAME_W, FRAME_H)
        const px = ctx.getImageData(0, 0, FRAME_W, FRAME_H).data
        let r = 0
        let g = 0
        let b = 0
        for (let i = 0; i < px.length; i += 4) {
          r += px[i]
          g += px[i + 1]
          b += px[i + 2]
        }
        const n = px.length / 4
        const on = isFingerOnLens(r / n, g / n, b / n)
        setFingerOn(on)

        if (on) {
          lastFingerAt = now
          if (!startedAt) startedAt = now
          samples = [...samples, { t: now, v: r / n }]
        } else if (startedAt && now - lastFingerAt > FINGER_GRACE_MS) {
          samples = [] // finger lifted: start the minute again
          startedAt = 0
        }

        const elapsed = startedAt ? now - startedAt : 0
        setProgress(Math.min(1, elapsed / MEASURE_MS))
        setWave(samples.filter((s) => s.t >= now - WAVE_MS).map((s) => s.v))

        if (elapsed >= MEASURE_MS) {
          stop()
          const stats = pulseStats(detectBeats(samples))
          setResult(stats)
          setStatus(stats ? 'done' : 'failed')
          return
        }
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    },
    [stop],
  )

  const start = useCallback(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }
    setStatus('starting')
    setResult(null)
    setProgress(0)
    setWave([])
    openCamera()
      .then(async ({ stream: s, hasTorch: torch }) => {
        stream.current = s
        setHasTorch(torch)
        const video = document.createElement('video')
        video.muted = true
        video.playsInline = true
        video.srcObject = s
        await video.play()
        setStatus('measuring')
        run(video)
      })
      .catch((e: unknown) => {
        stop()
        setStatus(e instanceof DOMException && e.name === 'NotAllowedError' ? 'denied' : 'unsupported')
      })
  }, [run, stop])

  const cancel = useCallback(() => {
    stop()
    setStatus('idle')
    setProgress(0)
    setWave([])
  }, [stop])

  return { status, progress, isFingerOn, hasTorch, wave, result, start, cancel }
}
