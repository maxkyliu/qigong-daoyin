import { useI18n } from '../i18n/I18nProvider'

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
}

export function ScreenHeader({ title, onBack }: ScreenHeaderProps) {
  const { t } = useI18n()
  return (
    <header className="screen-header">
      {onBack && (
        <button type="button" className="link-button" onClick={onBack}>
          ← {t('nav.back')}
        </button>
      )}
      <h1>{title}</h1>
    </header>
  )
}
