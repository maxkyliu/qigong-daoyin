import { ResearchLink } from '../components/ResearchLink'
import { lazy, Suspense, useCallback, useMemo, useRef, useState, type CSSProperties, type Ref } from 'react'
import { BreathDial } from '../components/BreathDial'
import type { BreathFlowHandle } from '../components/Meridians3D'
import { ScreenHeader } from '../components/ScreenHeader'
import { findMeridian } from '../data/meridians'
import {
  findSound,
  SET_BREATHS_EACH,
  SINGLE_BREATHS,
  SIX_SOUNDS,
  SOUND_RATIO,
  soundAtSetBreath,
  soundRoutineId,
  SOUNDS_SET_ID,
  type HealingSound,
} from '../data/sixSounds'
import { useGuidedBreaths, type GuidedBreaths } from '../hooks/useGuidedBreaths'
import { useMicLevel, type MicStatus } from '../hooks/useMicLevel'
import { useI18n } from '../i18n/I18nProvider'
import type { BreathMoment } from '../lib/breathRun'
import { prefersReducedMotion, supportsWebGL } from '../lib/device'
import type { Settings } from '../lib/settings'

const Meridians3D = lazy(() => import('../components/Meridians3D'))

const SET_BREATHS = SIX_SOUNDS.length * SET_BREATHS_EACH
const SOUND_CHANNELS = SIX_SOUNDS.map((s) => s.meridianId)
const minutes = (breaths: number): number => Math.round((breaths * (SOUND_RATIO.inhale + SOUND_RATIO.exhale)) / 60)
/** The sound as an English voice can read it: pinyin without tone marks. */
const plainPinyin = (s: HealingSound): string => s.pinyin.normalize('NFD').replace(/[̀-ͯ]/g, '')

interface SixSoundsProps {
  /** A sound to open on, e.g. 'chui'. */
  initialId?: string
  settings: Settings
  /** A session finished (or stopped after at least one breath). */
  onFinish: (routineId: string, breaths: number) => void
  onBack: () => void
}

interface LiveProps {
  sound: HealingSound
  moment: BreathMoment
  total: number
  micStatus: MicStatus
  meterRef: Ref<HTMLSpanElement>
  onStop: () => void
}

/** Under the figure while a session runs: the sound, the breath, and the voice meter. */
function SoundLive({ sound, moment, total, micStatus, meterRef, onStop }: LiveProps) {
  const { t } = useI18n()
  const color = findMeridian(sound.meridianId).color
  return (
    <div className="breath-live sound-live" style={{ '--sword': color } as CSSProperties}>
      <p className="sound-live__char" lang="zh-Hant">
        {sound.char} <span>{sound.pinyin}</span>
      </p>
      <BreathDial
        phase={moment.phase}
        secondsLeft={moment.secondsLeft}
        isActive
        duration={moment.duration}
        detail={t('mer.card.count', { n: moment.breath + 1, total })}
      />
      <p className="breath-live__text" aria-live="polite">
        {moment.phase === 'inhale' ? t('sounds.inhale') : t('sounds.exhale', { char: sound.char })}
      </p>
      {micStatus === 'on' && (
        <span className="sound-meter" aria-hidden="true">
          <span ref={meterRef} className="sound-meter__fill" />
        </span>
      )}
      <button type="button" className="btn btn--small btn--quiet" onClick={onStop}>
        {t('practice.stop')}
      </button>
    </div>
  )
}

function SoundCard({ sound, onPractise, isBusy }: { sound: HealingSound; onPractise: () => void; isBusy: boolean }) {
  const { t, pick } = useI18n()
  const m = findMeridian(sound.meridianId)
  return (
    <section className="sword-card sound-card" style={{ '--sword': m.color } as CSSProperties} aria-labelledby="sound-title">
      <h2 id="sound-title">
        <span className="sound-card__char" lang="zh-Hant">
          {sound.char}
        </span>{' '}
        {sound.pinyin} · {pick(m.organName)}
      </h2>
      <h3>{t('sounds.effect')}</h3>
      <p>{pick(sound.effect)}</p>
      <h3>{t('sounds.mouth')}</h3>
      <p>{pick(sound.mouth)}</p>
      {!isBusy && (
        <button type="button" className="btn btn--primary" onClick={onPractise}>
          {t('sounds.practise', { char: sound.char, n: SINGLE_BREATHS, min: minutes(SINGLE_BREATHS) })}
        </button>
      )}
    </section>
  )
}

function MicToggle({ status, onStart, onStop }: { status: MicStatus; onStart: () => void; onStop: () => void }) {
  const { t } = useI18n()
  const isOn = status === 'on'
  return (
    <div className="sound-mic">
      <button
        type="button"
        className={isOn ? 'bridge-toggle bridge-toggle--on' : 'bridge-toggle'}
        aria-pressed={isOn}
        disabled={status === 'starting'}
        onClick={isOn ? onStop : onStart}
      >
        <span className="bridge-toggle__switch" aria-hidden="true" />
        <span>{t('sounds.mic')}</span>
      </button>
      {(status === 'denied' || status === 'unsupported') && <p className="muted small">{t(`sounds.mic.${status}`)}</p>}
      <p className="muted small">{t('sounds.mic.note')}</p>
    </div>
  )
}

/** Spec §6.3 峨眉派六音聲波療癒: six sounds voiced on the out-breath, each rippling from its organ. */
export function SixSounds({ initialId, settings, onFinish, onBack }: SixSoundsProps) {
  const { t, pick, lang } = useI18n()
  const [selected, setSelected] = useState<HealingSound>(() => findSound(initialId) ?? SIX_SOUNDS[0])
  const hasWebGL = useMemo(() => supportsWebGL(), [])
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const [has3DFailed, set3DFailed] = useState(false)
  const flow = useRef<BreathFlowHandle>(null)
  const meter = useRef<HTMLSpanElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const mic = useMicLevel()
  const { read } = mic

  const onFrame = useCallback(
    (m: BreathMoment | null) => {
      const level = read()
      if (meter.current) meter.current.style.transform = `scaleX(${level})`
      flow.current?.breathe(m && { travel: 'exhale', phase: m.phase, progress: m.progress, ripple: mic.status === 'on' ? level : 1 })
    },
    [read, mic.status],
  )
  const saySound = (s: HealingSound) => (m: BreathMoment): string =>
    m.phase === 'inhale' ? t('phase.inhale') : lang === 'en' ? plainPinyin(s) : s.char

  const finishSingle = useCallback((n: number) => onFinish(soundRoutineId(selected.id), n), [onFinish, selected.id])
  const finishSet = useCallback((n: number) => onFinish(SOUNDS_SET_ID, n), [onFinish])
  const single = useGuidedBreaths({
    breaths: SINGLE_BREATHS,
    ratio: SOUND_RATIO,
    settings,
    onFrame,
    onFinish: finishSingle,
    spoken: saySound(selected),
  })
  const set = useGuidedBreaths({
    breaths: SET_BREATHS,
    ratio: SOUND_RATIO,
    settings,
    onFrame,
    onFinish: finishSet,
    spoken: (m) => saySound(soundAtSetBreath(m.breath))(m),
  })

  const isRunning = (g: GuidedBreaths): boolean => g.status === 'running' || g.status === 'paused'
  const active = isRunning(set) ? set : isRunning(single) ? single : null
  const shown = active === set ? soundAtSetBreath(set.moment.breath) : selected

  const begin = (g: GuidedBreaths): void => {
    g.start()
    stageRef.current?.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  const choose = (s: HealingSound): void => {
    active?.cancel()
    setSelected(s)
  }

  return (
    <main className="page sounds">
      <ScreenHeader title={t('sounds.title')} onBack={onBack} />
      <p className="learn__intro">{t('sounds.intro')}</p>

      <div className="liumai__stage meridians__stage" ref={stageRef}>
        {hasWebGL && !has3DFailed ? (
          <Suspense fallback={<div className="meridians-3d-wrap" />}>
            <div className="meridians-3d-wrap">
              <Meridians3D
                ref={flow}
                visibleIds={SOUND_CHANNELS}
                selectedId={shown.meridianId}
                reducedMotion={reducedMotion}
                onUnsupported={() => set3DFailed(true)}
              />
              <p className="view3d-hint">{t('practice.view3d.hint')}</p>
            </div>
          </Suspense>
        ) : (
          !active && <p className="muted small meridians__no3d">{t('mer.no3d')}</p>
        )}
        {active && (
          <SoundLive
            sound={shown}
            moment={active.moment}
            total={active === set ? SET_BREATHS : SINGLE_BREATHS}
            micStatus={mic.status}
            meterRef={meter}
            onStop={active.stop}
          />
        )}
      </div>

      <div className="sword-chips sound-chips" role="group" aria-label={t('sounds.pick')}>
        {SIX_SOUNDS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="sword-chip"
            style={{ '--sword': findMeridian(s.meridianId).color } as CSSProperties}
            aria-pressed={s.id === shown.id}
            onClick={() => choose(s)}
          >
            <span className="sword-chip__name sound-chip__char" lang="zh-Hant">
              {s.char}
            </span>
            <span className="sword-chip__finger">{pick(findMeridian(s.meridianId).organName)}</span>
          </button>
        ))}
      </div>

      <SoundCard sound={selected} isBusy={active !== null} onPractise={() => begin(single)} />

      <section className="sword-card sound-set" aria-labelledby="sound-set-title">
        <h2 id="sound-set-title">{t('sounds.set')}</h2>
        <p>{t('sounds.set.desc', { each: SET_BREATHS_EACH })}</p>
        {!active && (
          <button type="button" className="btn btn--primary" onClick={() => begin(set)}>
            {t('sounds.set.start', { min: minutes(SET_BREATHS) })}
          </button>
        )}
      </section>

      <MicToggle status={mic.status} onStart={() => void mic.start()} onStop={mic.stop} />
      <p className="muted small liumai__note">{t('sounds.note')}</p>
      <ResearchLink claimId="liuzijue" />
    </main>
  )
}
