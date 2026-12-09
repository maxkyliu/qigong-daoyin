import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { breathMoment, runSeconds, type BreathMoment, type InOutRatio } from '../lib/breathRun'
import { chime, keepAwake, speak, unlockAudio, vibrate } from '../lib/device'
import type { Settings } from '../lib/settings'
import { useSessionClock, type ClockStatus } from './useSessionClock'

export interface GuidedBreaths {
  readonly status: ClockStatus
  readonly moment: BreathMoment
  readonly start: () => void
  /** Ends early: hands on the breaths already finished, if any. */
  readonly stop: () => void
  /** Ends without handing anything on (e.g. the user picked something else). */
  readonly cancel: () => void
}

interface Options {
  readonly breaths: number
  readonly ratio: InOutRatio
  readonly settings: Settings
  /** Every frame while running; `null` once the run is over. */
  readonly onFrame: (m: BreathMoment | null) => void
  readonly onFinish: (breaths: number) => void
  /** What the voice says at a half-breath; defaults to the phase name. */
  readonly spoken?: (m: BreathMoment) => string
}

const coarse = (m: BreathMoment): string => `${m.breath}-${m.phase}-${m.secondsLeft}`

/** Runs a set of slow breaths with sound, vibration and voice cues at each half-breath. */
export function useGuidedBreaths({ breaths, ratio, settings, onFrame, onFinish, spoken }: Options): GuidedBreaths {
  const { t, lang } = useI18n()
  const at = useCallback((time: number) => breathMoment(time, ratio, breaths), [ratio, breaths])
  const [moment, setMoment] = useState<BreathMoment>(() => at(0))
  // the latest callbacks, so a new callback mid-session never re-runs the end-of-session effects
  const callbacks = useRef({ onFrame, onFinish })
  useEffect(() => {
    callbacks.current = { onFrame, onFinish }
  }, [onFrame, onFinish])

  const frame = useCallback(
    (time: number) => {
      const next = at(time)
      callbacks.current.onFrame(next)
      setMoment((prev) => (coarse(prev) === coarse(next) ? prev : next))
    },
    [at],
  )
  const clock = useSessionClock(runSeconds(ratio, breaths), frame)
  const { status, reset } = clock

  useEffect(() => {
    if (status !== 'running') return
    if (settings.sound) chime(moment.phase)
    if (settings.vibration) vibrate(moment.phase)
    if (settings.voice) speak(spoken?.(moment) ?? t(`phase.${moment.phase}`), lang, settings.chineseVoice)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per half-breath, not on every setting toggle
  }, [moment.breath, moment.phase, status === 'running'])

  useEffect(() => {
    void keepAwake(status === 'running')
  }, [status])

  useEffect(
    () => () => {
      void keepAwake(false)
      callbacks.current.onFrame(null)
    },
    [],
  )

  useEffect(() => {
    if (status !== 'done') return
    callbacks.current.onFrame(null)
    callbacks.current.onFinish(breaths)
  }, [status, breaths])

  const start = useCallback(() => {
    unlockAudio()
    clock.start()
  }, [clock])

  const cancel = useCallback(() => {
    reset()
    setMoment(at(0))
    callbacks.current.onFrame(null)
  }, [reset, at])

  const stop = useCallback(() => {
    const done = moment.breath
    cancel()
    if (done > 0) callbacks.current.onFinish(done)
  }, [moment.breath, cancel])

  return { status, moment, start, stop, cancel }
}
