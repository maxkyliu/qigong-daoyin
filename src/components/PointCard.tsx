import { getAcupoint } from '../data/acupoints'
import { useI18n } from '../i18n/I18nProvider'

interface PointCardProps {
  id: string
}

export function PointCard({ id }: PointCardProps) {
  const { t, pick } = useI18n()
  const p = getAcupoint(id)
  return (
    <article key={id} className="point-card">
      <header>
        <strong>{pick(p.name)}</strong>
        {p.code && (
          <span className="point-card__code" title={t('point.code')}>
            {p.code}
          </span>
        )}
      </header>
      {p.location && <p className="point-card__loc">{pick(p.location)}</p>}
      {p.effect && <p>{pick(p.effect)}</p>}
      {p.cue && <p className="point-card__cue">{pick(p.cue)}</p>}
    </article>
  )
}
