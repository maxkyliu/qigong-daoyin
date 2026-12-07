import { useState } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'

const FEELINGS = ['warm', 'tingling', 'relaxed', 'none'] as const
type Feeling = (typeof FEELINGS)[number]

interface SelfCheckProps {
  onSave: (feelings: readonly Feeling[]) => void
  /** Save, then measure the after-practice pulse. */
  onMeasure?: (feelings: readonly Feeling[]) => void
}

export function SelfCheck({ onSave, onMeasure }: SelfCheckProps) {
  const { t } = useI18n()
  const [picked, setPicked] = useState<readonly Feeling[]>([])

  const toggle = (f: Feeling): void =>
    setPicked((cur) => {
      if (f === 'none') return cur.includes('none') ? [] : ['none']
      const without = cur.filter((x) => x !== f && x !== 'none')
      return cur.includes(f) ? without : [...without, f]
    })

  return (
    <main className="page">
      <ScreenHeader title={t('selfcheck.title')} />
      <p>{t('selfcheck.question')}</p>
      <div className="chips" role="group">
        {FEELINGS.map((f) => (
          <button
            key={f}
            type="button"
            className={picked.includes(f) ? 'chip chip--on' : 'chip'}
            aria-pressed={picked.includes(f)}
            onClick={() => toggle(f)}
          >
            {t(`selfcheck.${f}` as MessageKey)}
          </button>
        ))}
      </div>
      <p className="muted small">{t('selfcheck.note')}</p>
      <button type="button" className="btn btn--primary btn--wide" onClick={() => onSave(picked)}>
        {t('selfcheck.save')}
      </button>
      {onMeasure && (
        <button type="button" className="btn btn--wide selfcheck__measure" onClick={() => onMeasure(picked)}>
          {t('selfcheck.measure')}
        </button>
      )}
    </main>
  )
}
