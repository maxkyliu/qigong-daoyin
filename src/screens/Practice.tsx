import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BodyFigure } from '../components/BodyFigure'
import { BreathDial } from '../components/BreathDial'
import { FlowLayer, type FlowHandle } from '../components/FlowLayer'
import { LoopBar, type LoopBarHandle } from '../components/LoopBar'
import { PointCard } from '../components/PointCard'
import { ACUPOINTS } from '../data/acupoints'
import { buildTimeline, sampleTimeline, swirlCircle, type TimelineOptions } from '../engine/timeline'
import type { Phase, Routine } from '../engine/types'
import { useSessionClock } from '../hooks/useSessionClock'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'
import { chime, keepAwake, prefersReducedMotion, speak, supportsWebGL, unlockAudio, vibrate } from '../lib/device'
import type { Settings } from '../lib/settings'
import type { PracticeStyle } from '../data/styles'

// three.js is large: load it only when the 360° view opens
const Body3D = lazy(() => import('../components/Body3D'))

interface PracticeProps {
  routine: Routine
  settings: Settings
  /** The session ended: completed, or stopped early after at least one cycle. */
  onFinish: (cyclesDone: number) => void
  onExit: () => void
  /** Called instead of onFinish when the timeline runs to the end (a continuous run moves to the next stage). */
  onComplete?: (cyclesDone: number) => void
  /** Start by itself (later stages of a continuous run). */
  autoStart?: boolean
  timelineOptions?: TimelineOptions
  /** e.g. "2 / 4" in a continuous run. */
  stageLabel?: string
  /** Offered before starting: the 易筋經 warm-up (spec §6.2). */
  onWarmup?: () => void
}

/** The 門派 style's cue for the breath now (spec §6.1); only the breathing phases have one. */
function StyleCue({ style, phase }: { style: Exclude<PracticeStyle, 'classic'>; phase: Phase }) {
  const { t } = useI18n()
  const cue = phase === 'inhale' || phase === 'hold' || phase === 'exhale' ? t(`style.${style}.cue.${phase}`) : null
  return (
    <p className={`style-cue style-cue--${style}`}>
      <strong>{t(`style.${style}.name`)}</strong>
      {cue && <span> · {cue}</span>}
    </p>
  )
}

interface FigurePoints {
  readonly labelIds: readonly string[]
  readonly dotIds: readonly string[]
  readonly mirrorIds: ReadonlySet<string>
}

/** Dots for every point the routine touches (backdrop included), labels for the key ones it travels through. */
function figurePoints(routine: Routine): FigurePoints {
  const steps = [routine.prepare, ...routine.cycle, routine.close]
  const all = [...steps, ...(routine.backdrop ?? [])]
  const unique = (ids: readonly string[]): string[] => [...new Set(ids)]
  return {
    labelIds: routine.labels ?? unique(steps.flatMap((s) => s.points)).filter((id) => ACUPOINTS.get(id)?.key),
    dotIds: unique(all.flatMap((s) => s.points)),
    mirrorIds: new Set(all.filter((s) => s.mirror).flatMap((s) => s.points)),
  }
}

interface CoarseState {
  readonly segmentIndex: number
  readonly secondsLeft: number
  /** During the 百會 swirl: e.g. "cw-2" (second clockwise circle). */
  readonly circle: string | null
}

export function Practice({
  routine,
  settings,
  onFinish,
  onExit,
  onComplete,
  autoStart = false,
  timelineOptions,
  stageLabel,
  onWarmup,
}: PracticeProps) {
  const { t, lang } = useI18n()
  const timeline = useMemo(
    () => buildTimeline(routine, settings.ratio, settings.cycles, settings.swirlCircles, timelineOptions),
    [routine, settings, timelineOptions],
  )
  const flow = useRef<FlowHandle>(null)
  const loopBar = useRef<LoopBarHandle>(null)
  const [coarse, setCoarse] = useState<CoarseState>({ segmentIndex: 0, secondsLeft: 0, circle: null })
  const [pointId, setPointId] = useState<string | null>(null)
  const [isDizzy, setDizzy] = useState(false)
  /** 鵲橋 switch (spec §8.1): on = tongue stays on the palate all session; off = joins on each exhale. */
  const [bridgeAlways, setBridgeAlways] = useState(false)
  /** Bumped on each replay so the step's cues sound again. */
  const [replays, setReplays] = useState(0)
  const [has3DFailed, set3DFailed] = useState(false)
  const hasWebGL = useMemo(() => routine.view3d === true && supportsWebGL(), [routine])
  const can3D = hasWebGL && !has3DFailed
  /** Stage 4: the 360° view by default where the device can draw it. */
  const [is3D, set3D] = useState(can3D)
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])

  const onFrame = useCallback(
    (time: number) => {
      const sample = sampleTimeline(timeline, time)
      flow.current?.render(sample, time)
      loopBar.current?.render(sample)
      const secondsLeft = Math.ceil(sample.remaining)
      const sc = sample.segment.step.swirl ? swirlCircle(sample.progress, settings.swirlCircles) : null
      const circle = sc ? `${sc.direction}-${sc.circle}` : null
      setCoarse((c) =>
        c.segmentIndex === sample.segmentIndex && c.secondsLeft === secondsLeft && c.circle === circle
          ? c
          : { segmentIndex: sample.segmentIndex, secondsLeft, circle },
      )
    },
    [timeline, settings.swirlCircles],
  )

  const clock = useSessionClock(timeline.total, onFrame)
  const { pause } = clock
  const segment = timeline.segments[coarse.segmentIndex]
  const phase: Phase = segment.step.phase
  const isActive = clock.status === 'running' || clock.status === 'paused'
  const isBridged = bridgeAlways || (isActive && segment.step.bridge === true)

  // cues at each phase change
  useEffect(() => {
    if (clock.status !== 'running') return
    if (settings.sound) chime(phase)
    if (settings.vibration) vibrate(phase)
    if (settings.voice) speak(t(`phase.${phase}` as MessageKey), lang, settings.chineseVoice)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once per segment, not on every setting toggle
  }, [coarse.segmentIndex, clock.status === 'running', replays])

  useEffect(() => {
    void keepAwake(clock.status === 'running')
    const reacquire = (): void => {
      // screen locked / app switched: pause so the session never jumps ahead unseen
      if (document.visibilityState === 'hidden') pause()
      else if (clock.status === 'running') void keepAwake(true)
    }
    document.addEventListener('visibilitychange', reacquire)
    return () => document.removeEventListener('visibilitychange', reacquire)
  }, [clock.status, pause])

  useEffect(() => () => void keepAwake(false), [])

  useEffect(() => {
    if (clock.status === 'done') (onComplete ?? onFinish)(timeline.cycles)
  }, [clock.status, onFinish, onComplete, timeline.cycles])

  const handlePoint = useCallback(
    (id: string) => {
      if (ACUPOINTS.get(id)?.key || routine.labels?.includes(id)) setPointId(id)
    },
    [routine],
  )

  const handleStart = (): void => {
    unlockAudio()
    clock.start()
  }

  // a continuous run's next stage starts itself once its transition is over
  const { start } = clock
  useEffect(() => {
    if (autoStart) start()
  }, [autoStart, start])

  const handleReplay = (): void => {
    clock.seek(segment.start)
    setReplays((n) => n + 1)
  }

  const handleDizzy = (): void => {
    clock.pause()
    setDizzy(true)
  }

  const handleStop = (): void => {
    const done = Math.max(0, Math.min(timeline.cycles, segment.cycle))
    clock.reset()
    if (done > 0) onFinish(done)
    else onExit()
  }

  const { labelIds, dotIds, mirrorIds } = useMemo(() => figurePoints(routine), [routine])
  const cycleNo = Math.min(timeline.cycles, Math.max(1, segment.cycle + 1))
  const [circleDir, circleNo] = coarse.circle?.split('-') ?? []
  const circleLabel =
    isActive && coarse.circle
      ? t(circleDir === 'cw' ? 'practice.circle.cw' : 'practice.circle.ccw', { n: circleNo, total: settings.swirlCircles })
      : undefined
  const loopsDone = clock.status === 'done' ? timeline.cycles : Math.max(0, Math.min(timeline.cycles, segment.cycle))
  const stepSecs = useMemo(
    () => new Map(timeline.segments.filter((s) => s.cycle === 0).map((s) => [s.step.id, s.duration])),
    [timeline],
  )

  const flatFigure = (
          <BodyFigure
            view={routine.view}
            viewBox={routine.viewBox}
            labelIds={labelIds}
            dotIds={dotIds}
            mirrorIds={mirrorIds}
            isBridgeActive={isBridged}
            isGroundingActive={isDizzy}
          >
            <FlowLayer
              ref={flow}
              routine={routine}
              swirlTurns={settings.swirlCircles}
              reducedMotion={reducedMotion}
              style={settings.style}
              onPointReached={handlePoint}
            />
          </BodyFigure>
  )

  return (
    <main className="practice">
      <header className="practice__top">
        <button type="button" className="link-button" onClick={onExit}>
          ← {t('nav.back')}
        </button>
        <h1 className="practice__title">
          {stageLabel && <span className="practice__stage-label">{stageLabel}</span>}
          {t(routine.titleKey as MessageKey)}
        </h1>
        <span className="practice__cycle">{isActive ? t('practice.cycle', { n: cycleNo, total: timeline.cycles }) : ''}</span>
      </header>

      <section className="practice__stage">
        {is3D ? (
          <Suspense fallback={flatFigure}>
            <Body3D
              ref={flow}
              routine={routine}
              reducedMotion={reducedMotion}
              style={settings.style}
              onPointReached={handlePoint}
              onUnsupported={() => {
                set3DFailed(true)
                set3D(false)
              }}
            />
            <p className="view3d-hint">{t('practice.view3d.hint')}</p>
          </Suspense>
        ) : (
          flatFigure
        )}
        {can3D && (
          <button
            type="button"
            className={is3D ? 'view-toggle view-toggle--on' : 'view-toggle'}
            aria-pressed={is3D}
            onClick={() => set3D((on) => !on)}
          >
            {t(is3D ? 'practice.view3d.flat' : 'practice.view3d.rotate')}
          </button>
        )}
        {routine.view === 'side' && (
          <button
            type="button"
            className={bridgeAlways ? 'bridge-toggle bridge-toggle--on' : 'bridge-toggle'}
            aria-pressed={bridgeAlways}
            title={t('practice.bridge.hint')}
            onClick={() => setBridgeAlways((on) => !on)}
          >
            <span className="bridge-toggle__switch" aria-hidden="true" />
            <span>{t('practice.bridge.toggle')}</span>
            <span className="bridge-toggle__state">{t(bridgeAlways ? 'practice.bridge.always' : 'practice.bridge.auto')}</span>
          </button>
        )}
        {isActive && isBridged && <p className="bridge-badge">{t('practice.bridge')}</p>}
        <BreathDial
          phase={phase}
          secondsLeft={coarse.secondsLeft}
          isActive={isActive}
          duration={segment.duration}
          detail={circleLabel}
        />
      </section>

      {routine.loopBar && (
        <LoopBar ref={loopBar} bar={routine.loopBar} durations={stepSecs} completed={loopsDone} total={timeline.cycles} />
      )}

      <section className="practice__caption" aria-live="polite">
        {isActive ? (
          <div className="caption-row">
            <p>{t(segment.step.captionKey as MessageKey, { n: settings.swirlCircles })}</p>
            {!isDizzy && (
              <button type="button" className="replay-step" aria-label={t('practice.replay')} onClick={handleReplay}>
                ↺ {t('practice.replay.short')}
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="muted">{t('practice.ready')}</p>
            {onWarmup && clock.status === 'idle' && (
              <button type="button" className="link-button practice__warmup" onClick={onWarmup}>
                {t('practice.warmup')} →
              </button>
            )}
          </>
        )}
        {isActive && settings.style !== 'classic' && <StyleCue style={settings.style} phase={phase} />}
        {isActive && pointId && <PointCard id={pointId} />}
      </section>

      <nav className="practice__controls" aria-label="controls">
        {clock.status === 'idle' && (
          <button type="button" className="btn btn--primary" onClick={handleStart}>
            {t('practice.start')}
          </button>
        )}
        {clock.status === 'running' && (
          <button type="button" className="btn" onClick={clock.pause}>
            {t('practice.pause')}
          </button>
        )}
        {clock.status === 'paused' && !isDizzy && (
          <button type="button" className="btn btn--primary" onClick={clock.resume}>
            {t('practice.resume')}
          </button>
        )}
        {isActive && (
          <>
            <button type="button" className="btn btn--quiet" onClick={handleStop}>
              {t('practice.stop')}
            </button>
            <button type="button" className="btn btn--warn" onClick={handleDizzy}>
              {t('practice.dizzy')}
            </button>
          </>
        )}
      </nav>

      {isDizzy && (
        <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="dizzy-title">
          <h2 id="dizzy-title">{t('dizzy.title')}</h2>
          <p>{t('dizzy.body')}</p>
          <button type="button" className="btn btn--primary" onClick={() => setDizzy(false)}>
            {t('dizzy.ok')}
          </button>
        </div>
      )}
    </main>
  )
}
