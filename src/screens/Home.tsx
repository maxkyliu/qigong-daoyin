import type { CSSProperties } from 'react'
import { SWORDS } from '../data/liumai'
import { BA_MAI_STAGES } from '../data/routines-bamai'
import { routineTitleKey, XIAO_ZHOU_TIAN } from '../data/routines'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'
import type { SessionRecord } from '../lib/settings'
import type { Go } from '../hooks/useHashRoute'

interface HomeProps {
  history: readonly SessionRecord[]
  go: Go
}

/** How many sessions of each routine have been finished. */
const countByRoutine = (history: readonly SessionRecord[]): ReadonlyMap<string, number> =>
  history.reduce((m, r) => (r.routineId ? new Map(m).set(r.routineId, (m.get(r.routineId) ?? 0) + 1) : m), new Map<string, number>())

export function Home({ history, go }: HomeProps) {
  const { t, lang } = useI18n()
  const lastSession = history.at(-1)
  const lastTitle = routineTitleKey(lastSession?.routineId)
  const counts = countByRoutine(history)
  const last = lastSession
    ? t(lastTitle ? 'home.lastSession.routine' : 'home.lastSession', {
        date: new Date(lastSession.endedAt).toLocaleDateString(lang === 'en' ? 'en' : 'zh-TW'),
        cycles: lastSession.cycles,
        routine: lastTitle ? t(lastTitle as MessageKey) : '',
      })
    : null

  return (
    <main className="home">
      <header className="home__hero">
        <p className="home__seal" aria-hidden="true">
          炁
        </p>
        <h1>{t('app.title')}</h1>
        <p className="home__subtitle">{t('app.subtitle')}</p>
        {last && (
          <button type="button" className="link-button home__last" onClick={() => go('history')}>
            {last} ›
          </button>
        )}
      </header>

      <section className="routine-card">
        <h2>{t(XIAO_ZHOU_TIAN.titleKey as MessageKey)}</h2>
        <p>{t('routine.xzt.desc')}</p>
        <div className="routine-card__actions">
          <button type="button" className="btn btn--primary" onClick={() => go('practice', false, XIAO_ZHOU_TIAN.id)}>
            {t('home.start')}
          </button>
          <button type="button" className="btn" onClick={() => go('learn', false, 'xzt')}>
            {t('home.learn')}
          </button>
        </div>
      </section>

      <section className="routine-card routine-card--bamai" aria-labelledby="bamai-title">
        <h2 id="bamai-title">{t('home.bamai')}</h2>
        <p>{t('home.bamai.desc')}</p>
        <p className="muted small">{t('home.bamai.prereq')}</p>
        <ol className="bamai-stages">
          {BA_MAI_STAGES.map((r, i) => (
            <li key={r.id}>
              <button type="button" className="bamai-stage" onClick={() => go('practice', false, r.id)}>
                <span className="bamai-stage__num" aria-hidden="true">
                  {i + 1}
                </span>
                <span>{t(`home.bm${i + 1}` as MessageKey)}</span>
                {(counts.get(r.id) ?? 0) > 0 && (
                  <span className="bamai-stage__done" title={t('home.done', { n: counts.get(r.id) ?? 0 })}>
                    ✓ {counts.get(r.id)}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
        <div className="routine-card__actions">
          <button type="button" className="btn btn--primary" onClick={() => go('flow', false, 'bamai')}>
            {t('home.bamai.flow')}
          </button>
          <button type="button" className="btn" onClick={() => go('learn', false, 'bamai')}>
            {t('home.learn')}
          </button>
        </div>
      </section>

      <section className="routine-card routine-card--liumai" aria-labelledby="liumai-title">
        <p className="routine-card__tag">{t('home.lm.tag')}</p>
        <h2 id="liumai-title">{t('home.lm')}</h2>
        <p>{t('home.lm.desc')}</p>
        <ul className="liumai-fingers" aria-hidden="true">
          {SWORDS.map((s) => (
            <li key={s.id} style={{ '--sword': s.color } as CSSProperties} />
          ))}
        </ul>
        <div className="routine-card__actions">
          <button type="button" className="btn" onClick={() => go('liumai')}>
            {t('home.lm.open')}
          </button>
        </div>
      </section>

      <section className="routine-card routine-card--research" aria-labelledby="research-title">
        <p className="routine-card__tag routine-card__tag--science">{t('home.research.tag')}</p>
        <h2 id="research-title">{t('home.research')}</h2>
        <p>{t('home.research.desc')}</p>
        <div className="routine-card__actions">
          <button type="button" className="btn" onClick={() => go('research')}>
            {t('home.research.open')}
          </button>
          <button type="button" className="btn" onClick={() => go('pulse')}>
            {t('home.pulse')}
          </button>
        </div>
      </section>

      <nav className="home__links">
        <button type="button" className="link-button" onClick={() => go('history')}>
          {t('nav.history')}
        </button>
        <button type="button" className="link-button" onClick={() => go('atlas')}>
          {t('nav.atlas')}
        </button>
        <button type="button" className="link-button" onClick={() => go('settings')}>
          {t('nav.settings')}
        </button>
        <button type="button" className="link-button" onClick={() => go('safety')}>
          {t('nav.safety')}
        </button>
        <button type="button" className="link-button" onClick={() => go('sources')}>
          {t('nav.sources')}
        </button>
      </nav>
    </main>
  )
}
