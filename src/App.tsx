import { useCallback, useEffect, useState } from 'react'
import { cardRoutineId } from './data/meridianBreath'
import { meridianArg } from './data/meridians'
import { BAMAI_FLOW_ID, findCourse, findRoutine, XIAO_ZHOU_TIAN } from './data/routines'
import { useHashRoute } from './hooks/useHashRoute'
import { I18nProvider } from './i18n/I18nProvider'
import { appendHistory, loadHistory, loadSettings, saveSettings, type SessionRecord, type Settings } from './lib/settings'
import { Atlas } from './screens/Atlas'
import { History } from './screens/History'
import { Home } from './screens/Home'
import { Learn } from './screens/Learn'
import { LiuMai } from './screens/LiuMai'
import { Meridians } from './screens/Meridians'
import { Practice } from './screens/Practice'
import { Pulse } from './screens/Pulse'
import { Research } from './screens/Research'
import { Safety } from './screens/Safety'
import { SelfCheck } from './screens/SelfCheck'
import { SettingsScreen } from './screens/SettingsScreen'
import { StageFlow } from './screens/StageFlow'
import { BA_MAI_STAGES } from './data/routines-bamai'
import { Sources } from './screens/Sources'
import { SixSounds } from './screens/SixSounds'
import { Styles } from './screens/Styles'
import { Warmup } from './screens/Warmup'
import { Qinggong } from './screens/Qinggong'
import { WARMUP_ROUTINE_ID } from './data/yijinjing'
import { ZiwuClock } from './screens/ZiwuClock'

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [history, setHistory] = useState<readonly SessionRecord[]>(() => loadHistory())
  /** The session just finished, waiting for the self-check before it is saved. */
  const [pending, setPending] = useState<{ cycles: number; routineId: string }>({ cycles: 0, routineId: '' })
  const [route, go, arg] = useHashRoute()

  const updateSettings = useCallback((s: Settings) => {
    setSettings(s)
    saveSettings(s)
  }, [])

  const handleFinish = useCallback(
    (cycles: number, routineId: string) => {
      setPending({ cycles, routineId })
      go('selfcheck', true)
    },
    [go],
  )

  const saveCheck = (feelings: readonly string[]): void =>
    setHistory(
      appendHistory({ endedAt: new Date().toISOString(), routineId: pending.routineId, cycles: pending.cycles, feelings }),
    )

  /** A session with no self-check (the warm-up leads straight into the Orbit). */
  const recordSession = useCallback(
    (routineId: string, cycles: number) =>
      setHistory(appendHistory({ endedAt: new Date().toISOString(), routineId, cycles, feelings: [] })),
    [],
  )

  const handleSaveCheck = (feelings: readonly string[]): void => {
    saveCheck(feelings)
    go('home', true)
  }

  const handleMeasureAfter = (feelings: readonly string[]): void => {
    saveCheck(feelings)
    go('pulse', true, 'after')
  }

  // each screen opens at its top, not wherever the previous one was scrolled
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route, arg])

  const home = (): void => go('home')

  const screen = (() => {
    if (!settings.safetyAccepted) {
      return <Safety isFirstRun onAccept={() => updateSettings({ ...settings, safetyAccepted: true })} onBack={home} />
    }
    switch (route) {
      case 'learn':
        return <Learn course={findCourse(arg)} onBack={home} onPractice={(id) => go('practice', false, id)} />
      case 'practice': {
        const routine = findRoutine(arg)
        return (
          <Practice
            key={routine.id}
            routine={routine}
            settings={settings}
            onWarmup={routine.id === XIAO_ZHOU_TIAN.id ? () => go('warmup') : undefined}
            onFinish={(cycles) => handleFinish(cycles, routine.id)}
            onExit={home}
          />
        )
      }
      case 'flow':
        return (
          <StageFlow
            stages={BA_MAI_STAGES}
            settings={settings}
            onFinish={(cycles) => handleFinish(cycles, BAMAI_FLOW_ID)}
            onExit={home}
          />
        )
      case 'selfcheck':
        return <SelfCheck onSave={handleSaveCheck} onMeasure={handleMeasureAfter} />
      case 'settings':
        return <SettingsScreen settings={settings} onChange={updateSettings} onStyles={() => go('styles')} onBack={home} />
      case 'styles':
        return <Styles settings={settings} onChange={updateSettings} onBack={home} />
      case 'safety':
        return <Safety isFirstRun={false} onAccept={home} onBack={home} />
      case 'liumai':
        return (
          <LiuMai
            initialId={arg}
            onAtlas={() => go('atlas')}
            onBack={home}
            onPractice={(id) => go('practice', false, id)}
          />
        )
      case 'history':
        return <History history={history} onPulse={() => go('pulse')} onBack={home} />
      case 'atlas':
        return <Atlas onBack={home} onOpen={(r, a) => go(r, false, a)} />
      case 'meridians':
        return (
          <Meridians
            initialId={arg}
            onSword={(id) => go('liumai', false, id)}
            onAtlas={() => go('atlas')}
            onClock={(id) => go('clock', false, meridianArg(id))}
            settings={settings}
            onCardFinish={(id, breaths) => handleFinish(breaths, cardRoutineId(id))}
            onBack={home}
          />
        )
      case 'sounds':
        return <SixSounds initialId={arg} settings={settings} onFinish={(id, breaths) => handleFinish(breaths, id)} onBack={home} />
      case 'physics':
        return <Qinggong onBack={home} />
      case 'warmup':
        return (
          <Warmup
            settings={settings}
            onFinish={(moves) => recordSession(WARMUP_ROUTINE_ID, moves)}
            onOrbit={() => go('practice', false, XIAO_ZHOU_TIAN.id)}
            onBack={home}
          />
        )
      case 'clock':
        return <ZiwuClock initialId={arg} onMap={(id) => go('meridians', false, meridianArg(id))} onBack={home} />
      case 'research':
        return <Research key={arg ?? 'all'} ratio={settings.ratio} focus={arg} onBack={home} onPulse={() => go('pulse')} />
      case 'pulse':
        return <Pulse key={arg ?? 'auto'} initialMoment={arg === 'after' || arg === 'before' ? arg : undefined} onBack={home} />
      case 'sources':
        return <Sources onBack={home} />
      default:
        return <Home history={history} style={settings.style} go={go} />
    }
  })()

  return <I18nProvider lang={settings.lang}>{screen}</I18nProvider>
}
