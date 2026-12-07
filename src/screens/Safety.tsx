import { ScreenHeader } from '../components/ScreenHeader'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'

const ITEMS: readonly MessageKey[] = ['safety.item1', 'safety.item2', 'safety.item3', 'safety.item4', 'safety.item5']

interface SafetyProps {
  isFirstRun: boolean
  onAccept: () => void
  onBack: () => void
}

export function Safety({ isFirstRun, onAccept, onBack }: SafetyProps) {
  const { t } = useI18n()
  return (
    <main className="page">
      <ScreenHeader title={t('safety.title')} onBack={isFirstRun ? undefined : onBack} />
      <ul className="safety-list">
        {ITEMS.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <p className="muted small">{t('safety.disclaimer')}</p>
      {isFirstRun && (
        <button type="button" className="btn btn--primary btn--wide" onClick={onAccept}>
          {t('safety.agree')}
        </button>
      )}
    </main>
  )
}
