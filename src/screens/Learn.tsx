import { ScreenHeader } from '../components/ScreenHeader'
import type { Course } from '../data/routines'
import { useI18n } from '../i18n/I18nProvider'
import type { MessageKey } from '../i18n/translate'

interface LearnProps {
  course: Course
  onBack: () => void
  onPractice: (routineId: string) => void
}

export function Learn({ course, onBack, onPractice }: LearnProps) {
  const { t } = useI18n()
  const k = (stage: string, part: string): string => t(`learn.${stage}.${part}` as MessageKey)
  const isBookended = course.id === 'xzt' // 預備式 and 收功式 open and close the list
  const last = course.stages.length - 1

  const marker = (i: number): string => {
    if (!isBookended) return String(i + 1)
    if (i === 0) return '◦'
    return i === last ? '•' : String(i)
  }

  return (
    <main className="page">
      <ScreenHeader title={t(course.titleKey as MessageKey)} onBack={onBack} />
      {course.id === 'bamai' && <p className="muted learn__intro">{t('learn.bamai.intro')}</p>}
      <ol className="stage-list">
        {course.stages.map(({ key, routineId }, i) => (
          <li key={key} className={`stage stage--${key}`}>
            <span className="stage__num" aria-hidden="true">
              {marker(i)}
            </span>
            <div>
              <h2>{k(key, 'title')}</h2>
              <dl>
                <dt>{t('learn.breath')}</dt>
                <dd>{k(key, 'breath')}</dd>
                <dt>{t('learn.mind')}</dt>
                <dd>{k(key, 'mind')}</dd>
                <dt>{t('learn.points')}</dt>
                <dd>{k(key, 'points')}</dd>
              </dl>
              {routineId && (
                <button type="button" className="btn btn--small stage__practice" onClick={() => onPractice(routineId)}>
                  {t('learn.practiceStage')}
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="btn btn--primary btn--wide" onClick={() => onPractice(course.routineId)}>
        {t('learn.practiceNow')}
      </button>
    </main>
  )
}
