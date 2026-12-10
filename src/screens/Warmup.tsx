import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BreathDial } from '../components/BreathDial'
import { ResearchLink } from '../components/ResearchLink'
import { ScreenHeader } from '../components/ScreenHeader'
import { WarmupFigure } from '../components/WarmupFigure'
import { WARMUP, WARMUP_BEATS, WARMUP_TOTAL, warmupAt, type WarmupMove } from '../data/yijinjing'
import { useSessionClock } from '../hooks/useSessionClock'
import { useI18n } from '../i18n/I18nProvider'
import { chime, keepAwake, prefersReducedMotion, speak, unlockAudio, vibrate } from '../lib/device'
import { trail } from '../lib/warmupPose'
import type { Settings } from '../lib/settings'

interface WarmupProps {
  settings: Settings
  /** The warm-up ran to the end (or was stopped after the first move): moves done. */
  onFinish: (moves: number) => void
  /** Straight on to seated 小周天. */
  onOrbit: () => void
  onBack: () => void
}

/** Seconds for one in-and-out of the looping preview before the session starts. */
const PREVIEW_CYCLE = 6

interface Motion {
  readonly amount: number
  /** The arms, trailing the body a little. */
  readonly arms: number
}

const HELD: Motion = { amount: 1, arms: 1 }

/** Before starting, the chosen move eases in and out on a loop (held at its full pose for reduced motion). */
function usePreviewMotion(isOn: boolean, reducedMotion: boolean): Motion {
  const [motion, setMotion] = useState<Motion>(reducedMotion ? HELD : { amount: 0, arms: 0 })
  useEffect(() => {
    if (!isOn || reducedMotion || typeof requestAnimationFrame !== 'function') return
    let frame = 0
    const t0 = performance.now()
    let last = t0
    const tick = (now: number): void => {
      const phase = (((now - t0) / 1000) % PREVIEW_CYCLE) / PREVIEW_CYCLE
      const amount = 0.5 - 0.5 * Math.cos(phase * 2 * Math.PI)
      const dt = (now - last) / 1000
      last = now
      setMotion((m) => ({ amount, arms: trail(m.arms, amount, dt) }))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [isOn, reducedMotion])
  return reducedMotion ? HELD : motion
}

interface MoveListProps {
  activeIndex: number | null
  previewId: WarmupMove['id']
  onPreview: (m: WarmupMove) => void
}

/** The six moves, each with a still of its full pose; kept apart so the per-frame figure does not redraw it. */
const MoveList = memo(function MoveList({ activeIndex, previewId, onPreview }: MoveListProps) {
  const { t, pick } = useI18n()
  const isActive = activeIndex !== null
  return (
    <ol className="warmup-moves" aria-label={t('warmup.moves')}>
      {WARMUP.map((m, i) => {
        const isNow = activeIndex === i
        const isPreview = !isActive && previewId === m.id
        return (
          <li key={m.id} className={isNow || isPreview ? 'is-on' : undefined} aria-current={isNow ? 'step' : undefined}>
            <button type="button" className="warmup-moves__head" disabled={isActive} aria-pressed={isPreview} onClick={() => onPreview(m)}>
              <WarmupFigure move={m.id} amount={1} className="wu-fig--thumb" />
              <span className="warmup-moves__title">
                <strong>{pick(m.name)}</strong>
                <span className="muted small">
                  {t('warmup.reps', { n: m.reps })} · {t(`phase.${m.into}`)}
                  {t('warmup.intoMove')}
                </span>
              </span>
            </button>
            <p>{pick(m.how)}</p>
            {m.caution && <p className="warmup-moves__caution">{pick(m.caution)}</p>}
          </li>
        )
      })}
    </ol>
  )
})

/** Spec §6.2: a short 易筋經 warm-up before seated 小周天, with a figure doing each move. */
export function Warmup({ settings, onFinish, onOrbit, onBack }: WarmupProps) {
  const { t, pick, lang } = useI18n()
  const stageRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const [beatIndex, setBeatIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(WARMUP_BEATS[0].secs)
  const [live, setLive] = useState({ amount: 0, arms: 0, progress: 0 })
  const lastFrame = useRef(0)
  const [previewId, setPreviewId] = useState<WarmupMove['id']>(WARMUP[0].id)

  const onFrame = useCallback((time: number) => {
    const m = warmupAt(time)
    setBeatIndex(m.beatIndex)
    setSecondsLeft(m.secondsLeft)
    const dt = time - lastFrame.current
    lastFrame.current = time
    setLive((l) => ({ amount: m.amount, arms: reducedMotion ? m.amount : trail(l.arms, m.amount, dt), progress: m.progress }))
  }, [reducedMotion])
  const clock = useSessionClock(WARMUP_TOTAL, onFrame)
  const { status, reset } = clock
  const isActive = status === 'running' || status === 'paused'
  const beat = WARMUP_BEATS[beatIndex]
  const previewMotion = usePreviewMotion(!isActive && status !== 'done', reducedMotion)

  // cues at each half of a repetition; the voice names each move as it starts
  useEffect(() => {
    if (status !== 'running') return
    if (settings.sound) chime(beat.breath)
    if (settings.vibration) vibrate(beat.breath)
    if (settings.voice) {
      const isNewMove = beat.rep === 0 && beat.isInto
      speak(isNewMove ? pick(beat.move.name) : t(`phase.${beat.breath}`), lang, settings.chineseVoice)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per beat, not on every setting toggle
  }, [beatIndex, status === 'running'])

  useEffect(() => {
    void keepAwake(status === 'running')
  }, [status])
  useEffect(() => () => void keepAwake(false), [])

  // the latest callback, so a re-render after saving never saves again
  const finish = useRef(onFinish)
  useEffect(() => {
    finish.current = onFinish
  }, [onFinish])
  useEffect(() => {
    if (status === 'done') finish.current(WARMUP.length)
  }, [status])

  const start = (): void => {
    unlockAudio()
    clock.start()
    stageRef.current?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const stop = (): void => {
    const done = beat.moveIndex
    reset()
    setBeatIndex(0)
    if (done > 0) finish.current(done)
  }

  const preview = useCallback((m: WarmupMove): void => setPreviewId(m.id), [])
  const previewMove = WARMUP.find((m) => m.id === previewId) ?? WARMUP[0]

  const sideLabel = beat.move.alternates ? ` · ${t(beat.side === 1 ? 'warmup.left' : 'warmup.right')}` : ''

  return (
    <main className="page warmup">
      <ScreenHeader title={t('warmup.title')} onBack={onBack} />
      <p className="learn__intro">{t('warmup.intro')}</p>

      <div className="liumai__stage meridians__stage" ref={stageRef}>
        {isActive ? (
          <WarmupFigure
            move={beat.move.id}
            amount={live.amount}
            arms={live.arms}
            side={beat.side}
            breath={beat.breath}
            progress={live.progress}
            label={`${pick(beat.move.name)}${sideLabel}`}
            className="wu-fig--stage"
          />
        ) : (
          <WarmupFigure move={previewMove.id} amount={previewMotion.amount} arms={previewMotion.arms} label={pick(previewMove.name)} className="wu-fig--stage" />
        )}
        {isActive && (
          <div className="breath-live warmup-live">
            <p className="warmup-live__move">
              {pick(beat.move.name)}
              <span>
                {t('warmup.rep', { n: beat.rep + 1, total: beat.move.reps })}
                {sideLabel}
              </span>
            </p>
            <BreathDial phase={beat.breath} secondsLeft={secondsLeft} isActive duration={beat.secs} />
            <p className="breath-live__text" aria-live="polite">
              {pick(beat.isInto ? beat.move.intoCue : beat.move.backCue)}
            </p>
            <button type="button" className="btn btn--small btn--quiet" onClick={stop}>
              {t('practice.stop')}
            </button>
          </div>
        )}
        {status === 'done' && (
          <div className="breath-live warmup-done" role="status">
            <p className="warmup-done__motto">{t('warmup.motto')}</p>
            <div className="routine-card__actions">
              <button type="button" className="btn btn--primary" onClick={onOrbit}>
                {t('warmup.toOrbit')}
              </button>
              <button type="button" className="btn" onClick={onBack}>
                {t('nav.back')}
              </button>
            </div>
          </div>
        )}
      </div>

      {!isActive && status !== 'done' && (
        <div className="warmup__start">
          <button type="button" className="btn btn--primary" onClick={start}>
            {t('warmup.start', { min: Math.round(WARMUP_TOTAL / 60) })}
          </button>
          <button type="button" className="link-button" onClick={onOrbit}>
            {t('warmup.skip')} →
          </button>
        </div>
      )}

      <MoveList activeIndex={isActive ? beat.moveIndex : null} previewId={previewId} onPreview={preview} />
      <p className="muted small liumai__note">{t('warmup.note')}</p>
      <ResearchLink claimId="yijinjing" />
    </main>
  )
}
