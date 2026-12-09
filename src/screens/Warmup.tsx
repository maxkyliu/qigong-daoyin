import { ResearchLink } from '../components/ResearchLink'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BreathDial } from '../components/BreathDial'
import { ScreenHeader } from '../components/ScreenHeader'
import type { SpineHandle } from '../components/Spine3D'
import { WARMUP, WARMUP_BEATS, WARMUP_TOTAL, warmupAt, type WarmupMove } from '../data/yijinjing'
import { useSessionClock } from '../hooks/useSessionClock'
import { useI18n } from '../i18n/I18nProvider'
import { chime, keepAwake, prefersReducedMotion, speak, supportsWebGL, unlockAudio, vibrate } from '../lib/device'
import type { Settings } from '../lib/settings'
import { spinePose } from '../lib/spinePose'

const Spine3D = lazy(() => import('../components/Spine3D'))

interface WarmupProps {
  settings: Settings
  /** The warm-up ran to the end (or was stopped after the first move): moves done. */
  onFinish: (moves: number) => void
  /** Straight on to seated 小周天. */
  onOrbit: () => void
  onBack: () => void
}

/** Shows a move's full pose on the spine while nothing is playing. */
const previewPose = (m: WarmupMove) => spinePose(m.action, m.weights, 1)

/** Spec §6.2: a short 易筋經 warm-up before seated 小周天, with the spine lit as it moves. */
export function Warmup({ settings, onFinish, onOrbit, onBack }: WarmupProps) {
  const { t, pick, lang } = useI18n()
  const spine = useRef<SpineHandle>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const hasWebGL = useMemo(() => supportsWebGL(), [])
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const [has3DFailed, set3DFailed] = useState(false)
  const [beatIndex, setBeatIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(WARMUP_BEATS[0].secs)
  const [previewId, setPreviewId] = useState<WarmupMove['id'] | null>(null)

  const onFrame = useCallback((time: number) => {
    const m = warmupAt(time)
    spine.current?.pose(spinePose(m.beat.move.action, m.beat.move.weights, m.amount, m.beat.side))
    setBeatIndex(m.beatIndex)
    setSecondsLeft(m.secondsLeft)
  }, [])
  const clock = useSessionClock(WARMUP_TOTAL, onFrame)
  const { status, reset } = clock
  const isActive = status === 'running' || status === 'paused'
  const beat = WARMUP_BEATS[beatIndex]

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
    setPreviewId(null)
    clock.start()
    stageRef.current?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const stop = (): void => {
    const done = beat.moveIndex
    reset()
    setBeatIndex(0)
    if (done > 0) finish.current(done)
  }

  const preview = (m: WarmupMove): void => {
    if (isActive) return
    setPreviewId(m.id)
    spine.current?.pose(previewPose(m))
  }

  const sideLabel = beat.move.alternates ? ` · ${t(beat.side === 1 ? 'warmup.left' : 'warmup.right')}` : ''

  return (
    <main className="page warmup">
      <ScreenHeader title={t('warmup.title')} onBack={onBack} />
      <p className="learn__intro">{t('warmup.intro')}</p>

      <div className="liumai__stage meridians__stage" ref={stageRef}>
        {hasWebGL && !has3DFailed ? (
          <Suspense fallback={<div className="spine-3d-wrap" />}>
            <div className="spine-3d-wrap">
              <Spine3D ref={spine} reducedMotion={reducedMotion} onUnsupported={() => set3DFailed(true)} />
              <p className="view3d-hint">{t('practice.view3d.hint')}</p>
            </div>
          </Suspense>
        ) : (
          !isActive && <p className="muted small meridians__no3d">{t('warmup.no3d')}</p>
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

      <ol className="warmup-moves" aria-label={t('warmup.moves')}>
        {WARMUP.map((m, i) => {
          const isNow = isActive && i === beat.moveIndex
          const isPreview = !isActive && previewId === m.id
          return (
            <li key={m.id} className={isNow || isPreview ? 'is-on' : undefined} aria-current={isNow ? 'step' : undefined}>
              <button type="button" className="warmup-moves__head" disabled={isActive} onClick={() => preview(m)}>
                <strong>{pick(m.name)}</strong>
                <span className="muted small">
                  {t('warmup.reps', { n: m.reps })} · {t(`phase.${m.into}`)}
                  {t('warmup.intoMove')}
                </span>
              </button>
              <p>{pick(m.how)}</p>
              {m.caution && <p className="warmup-moves__caution">{pick(m.caution)}</p>}
            </li>
          )
        })}
      </ol>
      <p className="muted small liumai__note">{t('warmup.note')}</p>
      <ResearchLink claimId="yijinjing" />
    </main>
  )
}
