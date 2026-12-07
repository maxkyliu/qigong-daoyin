import { ScreenHeader } from '../components/ScreenHeader'
import { SOURCES } from '../data/sources'
import { useI18n } from '../i18n/I18nProvider'

interface SourcesProps {
  onBack: () => void
}

export function Sources({ onBack }: SourcesProps) {
  const { t, pick } = useI18n()
  return (
    <main className="page">
      <ScreenHeader title={t('sources.title')} onBack={onBack} />
      <p className="muted small">{t('sources.note')}</p>
      <ol className="source-list">
        {SOURCES.map((s) => (
          <li key={s.id}>
            {s.url ? (
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.title}
              </a>
            ) : (
              <span>{s.title}</span>
            )}
            <span className="source-list__kind">{pick(s.kind)}</span>
          </li>
        ))}
      </ol>
    </main>
  )
}
