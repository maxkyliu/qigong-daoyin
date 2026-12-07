import { useEffect, useMemo, useRef, useState } from 'react'
import type { Routine } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'
import type { Settings } from '../lib/settings'
import { Practice } from './Practice'

/** How long the "camera" rests on the next stage's title before it starts. */
export const TRANSITION_MS = 3200

interface StageFlowProps {
  stages: readonly Routine[]
  settings: Settings
  /** Total cycles done across stages, when the run completes or is stopped. */
  onFinish: (cyclesDone: number) => void
  onExit: () => void
}

/**
 * Spec §5.2: the four 八脈 stages as one guided practice. The opening preparation
 * plays once, the closing once at the end; between stages a short transition card
 * names the next stage while the view settles into its new framing.
 */
export function StageFlow({ stages, settings, onFinish, onExit }: StageFlowProps) {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)
  const [isTransition, setTransition] = useState(false)
  const done = useRef(0)
  const stage = stages[index]
  const isLast = index === stages.length - 1
  const options = useMemo(() => ({ prepare: index === 0, close: isLast }), [index, isLast])

  useEffect(() => {
    if (!isTransition) return
    const id = window.setTimeout(() => setTransition(false), TRANSITION_MS)
    return () => window.clearTimeout(id)
  }, [isTransition])

  const handleComplete = (cycles: number): void => {
    done.current += cycles
    if (isLast) {
      onFinish(done.current)
      return
    }
    setIndex((i) => i + 1)
    setTransition(true)
  }

  const handleStop = (cycles: number): void => onFinish(done.current + cycles)
  const handleExit = (): void => (done.current > 0 ? onFinish(done.current) : onExit())

  return (
    <div className={index > 0 ? 'stage-flow stage-flow--moving' : 'stage-flow'} key={stage.id}>
      <Practice
        routine={stage}
        settings={settings}
        timelineOptions={options}
        autoStart={index > 0 && !isTransition}
        stageLabel={t('flow.stage', { n: index + 1, total: stages.length })}
        onComplete={handleComplete}
        onFinish={handleStop}
        onExit={handleExit}
      />
      {isTransition && (
        <div className="stage-intro" role="status">
          <p className="stage-intro__n">{t('flow.next', { n: index + 1, total: stages.length })}</p>
          <p className="stage-intro__title">{t(stage.titleKey as MessageKey)}</p>
        </div>
      )}
    </div>
  )
}
