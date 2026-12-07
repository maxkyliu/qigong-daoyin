import { useCallback, useEffect, useRef, useState } from 'react'

export type ClockStatus = 'idle' | 'running' | 'paused' | 'done'

interface SessionClock {
  readonly status: ClockStatus
  readonly start: () => void
  readonly pause: () => void
  readonly resume: () => void
  readonly reset: () => void
  /** Jump to `t` seconds, keeping the current running / paused state. */
  readonly seek: (t: number) => void
}

/**
 * Drives a session of `total` seconds with requestAnimationFrame and calls `onFrame(t)`
 * every frame. Time is tracked from performance.now so pauses and dropped frames never drift.
 */
export function useSessionClock(total: number, onFrame: (t: number) => void): SessionClock {
  const [status, setStatus] = useState<ClockStatus>('idle')
  const offset = useRef(0) // seconds accumulated before the current run
  const runStart = useRef(0)
  const frameCb = useRef(onFrame)

  useEffect(() => {
    frameCb.current = onFrame
  }, [onFrame])

  useEffect(() => {
    if (status !== 'running') return
    runStart.current = performance.now()
    let id = 0
    const loop = (now: number): void => {
      const t = offset.current + (now - runStart.current) / 1000
      frameCb.current(Math.min(t, total))
      if (t >= total) {
        offset.current = total
        setStatus('done')
        return
      }
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(id)
      offset.current = Math.min(total, offset.current + (performance.now() - runStart.current) / 1000)
    }
  }, [status, total])

  const start = useCallback(() => {
    offset.current = 0
    setStatus('running')
  }, [])
  const pause = useCallback(() => setStatus((s) => (s === 'running' ? 'paused' : s)), [])
  const resume = useCallback(() => setStatus((s) => (s === 'paused' ? 'running' : s)), [])
  const reset = useCallback(() => {
    offset.current = 0
    setStatus('idle')
    frameCb.current(0)
  }, [])

  const seek = useCallback(
    (t: number) => {
      const target = Math.min(total, Math.max(0, t))
      offset.current = target
      runStart.current = performance.now() // a running loop continues from `target`
      frameCb.current(target)
    },
    [total],
  )

  return { status, start, pause, resume, reset, seek }
}
