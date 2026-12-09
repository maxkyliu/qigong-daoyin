import { useI18n } from '../i18n/I18nProvider'

/** "What the research says ›": jumps to one graded note on the research page. */
export function ResearchLink({ claimId }: { claimId: string }) {
  const { t } = useI18n()
  return (
    <a className="research-link" href={`#/research/${claimId}`}>
      {t('research.link')} ›
    </a>
  )
}
