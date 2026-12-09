import { shortName } from '../components/figureLabels'
import { ScreenHeader } from '../components/ScreenHeader'
import { getAcupoint } from '../data/acupoints'
import { ATLAS, ATLAS_GROUPS, type AtlasChannel } from '../data/atlas'
import { useI18n } from '../i18n/I18nProvider'

interface AtlasProps {
  /** Opens the channel's animation: a practice routine or a 六脈神劍 sword. */
  onOpen: (route: AtlasChannel['link']['route'], arg: string) => void
  onBack: () => void
}

function ChannelRow({ c, onOpen }: { c: AtlasChannel; onOpen: AtlasProps['onOpen'] }) {
  const { t, pick } = useI18n()
  const names = c.pointIds.map((id) => shortName(pick(getAcupoint(id).name)))
  return (
    <details className={`atlas-row atlas-row--${c.group}`}>
      <summary>
        <span className="atlas-row__name">{pick(c.name)}</span>
        {c.alias && <span className="atlas-row__alias">{pick(c.alias)}</span>}
        <span className="atlas-row__points">{names.join('・')}</span>
      </summary>
      <div className="atlas-row__body">
        <h4>{t('atlas.route')}</h4>
        <p>{pick(c.route)}</p>
        {c.confluent && (
          <p className="atlas-row__confluent">
            <span>{t('atlas.confluent')}</span> {pick(c.confluent)}
          </p>
        )}
        {(c.nerve || c.benefit) && (
          <dl className="atlas-row__facts">
            {c.nerve && (
              <>
                <dt>{t('atlas.nerve')}</dt>
                <dd>{pick(c.nerve)}</dd>
              </>
            )}
            {c.benefit && (
              <>
                <dt>{t('atlas.benefit')}</dt>
                <dd>{pick(c.benefit)}</dd>
              </>
            )}
          </dl>
        )}
        <table className="atlas-points">
          <thead>
            <tr>
              <th scope="col">{t('atlas.point')}</th>
              <th scope="col">{t('atlas.detail')}</th>
            </tr>
          </thead>
          <tbody>
            {c.pointIds.map((id) => {
              const p = getAcupoint(id)
              return (
                <tr key={id}>
                  <th scope="row">
                    {shortName(pick(p.name))}
                    {p.code && <span className="atlas-points__code">{p.code}</span>}
                  </th>
                  <td>
                    {p.location && <span className="atlas-points__loc">{pick(p.location)}</span>}
                    {p.effect ? pick(p.effect) : !p.location && <span className="muted">—</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {c.note && <p className="muted small">{pick(c.note)}</p>}
        <button type="button" className="btn btn--small" onClick={() => onOpen(c.link.route, c.link.arg)}>
          {t('atlas.animate')}
        </button>
      </div>
    </details>
  )
}

export function Atlas({ onOpen, onBack }: AtlasProps) {
  const { t } = useI18n()
  return (
    <main className="page atlas">
      <ScreenHeader title={t('atlas.title')} onBack={onBack} />
      <p className="learn__intro">{t('atlas.intro')}</p>
      {ATLAS_GROUPS.map((g) => (
        <section key={g} className="atlas-group" aria-labelledby={`atlas-${g}`}>
          <h2 id={`atlas-${g}`}>{t(`atlas.group.${g}`)}</h2>
          {ATLAS.filter((c) => c.group === g).map((c) => (
            <ChannelRow key={c.id} c={c} onOpen={onOpen} />
          ))}
        </section>
      ))}
      <p className="muted small liumai__note">{t('atlas.footnote')}</p>
    </main>
  )
}
