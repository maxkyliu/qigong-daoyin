import { useImperativeHandle, useRef, type Ref } from 'react'
import { segmentFills } from '../engine/timeline'
import type { LoopBarSpec, TimelineSample } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'

export interface LoopBarHandle {
  render: (sample: TimelineSample) => void
}

interface LoopBarProps {
  bar: LoopBarSpec
  /** Seconds each segment's step lasts, so each part of the bar is as long as its breath. */
  durations: ReadonlyMap<string, number>
  completed: number
  total: number
  ref?: Ref<LoopBarHandle>
}

/** Spec §8.2 stage 1: the 主軸連通 bar fills up the Du vessel, then down the Ren vessel, each breath. */
export function LoopBar({ bar, durations, completed, total, ref }: LoopBarProps) {
  const { t } = useI18n()
  const fills = useRef<(HTMLSpanElement | null)[]>([])

  useImperativeHandle(ref, () => ({
    render(sample) {
      segmentFills(bar, sample).forEach((f, i) => {
        const el = fills.current[i]
        if (el) el.style.transform = `scaleX(${f.toFixed(3)})`
      })
    },
  }))

  return (
    <section className="loop-bar" aria-label={t(bar.titleKey as MessageKey)}>
      <div className="loop-bar__head">
        <span className="loop-bar__title">{t(bar.titleKey as MessageKey)}</span>
        <span className="loop-bar__count">{t('loop.count', { n: completed, total })}</span>
      </div>
      <div className="loop-bar__track" aria-hidden="true">
        {bar.segments.map((s, i) => (
          <span key={s.stepId} className={`loop-bar__seg loop-bar__seg--${i}`} style={{ flexGrow: durations.get(s.stepId) ?? 1 }}>
            <span
              className="loop-bar__fill"
              ref={(el) => {
                fills.current[i] = el
              }}
            />
          </span>
        ))}
      </div>
      <div className="loop-bar__labels">
        {bar.segments.map((s) => (
          <span key={s.stepId} style={{ flexGrow: durations.get(s.stepId) ?? 1 }}>
            {t(s.labelKey as MessageKey)}
          </span>
        ))}
      </div>
    </section>
  )
}
