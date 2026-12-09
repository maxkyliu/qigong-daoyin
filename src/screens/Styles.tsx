import { ScreenHeader } from '../components/ScreenHeader'
import { PRACTICE_STYLES, STYLE_RATIOS, type PracticeStyle } from '../data/styles'
import { FLOW_MOTION, helixOffset, particleColor } from '../engine/flowStyle'
import type { BreathRatio } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'
import { parseSettings, type Settings } from '../lib/settings'

interface StylesProps {
  settings: Settings
  onChange: (s: Settings) => void
  onBack: () => void
}

const PREVIEW_W = 280
const PREVIEW_H = 56
const PREVIEW_DOTS = 22
/** The preview trail's head, as a fraction of the strip's width. */
const PREVIEW_HEAD = 0.92

/** A wave across the strip, standing in for a channel. */
const waveY = (x: number): number => PREVIEW_H / 2 + Math.sin((x / PREVIEW_W) * Math.PI * 2) * 9

const sameRatio = (a: BreathRatio, b: BreathRatio): boolean => a.inhale === b.inhale && a.hold === b.hold && a.exhale === b.exhale

/** A still of the style's flowing light, drawn with the practice's own colours and spacing. */
function StylePreview({ style }: { style: PracticeStyle }) {
  const motion = FLOW_MOTION[style]
  const dots = Array.from({ length: PREVIEW_DOTS }, (_, i) => {
    const x = (PREVIEW_HEAD - i * 0.035 * motion.spacing) * PREVIEW_W
    const y = waveY(x) + helixOffset(style, i, 0)
    const k = i / PREVIEW_DOTS
    return { i, x, y, r: ((i === 0 ? 4.2 : 3.2 * (1 - k) + 0.6) * motion.size).toFixed(2), o: i === 0 ? 1 : 0.85 * (1 - k) }
  }).filter((d) => d.x > 0)
  const path = Array.from({ length: 29 }, (_, i) => {
    const x = (i / 28) * PREVIEW_W
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${waveY(x).toFixed(1)}`
  }).join('')
  return (
    <svg className="style-preview" viewBox={`0 0 ${PREVIEW_W} ${PREVIEW_H}`} aria-hidden="true">
      <path d={path} className="style-preview__path" />
      {dots.map((d) => (
        <circle key={d.i} cx={d.x} cy={d.y} r={d.r} opacity={d.o} fill={particleColor(style, 'yang', d.i, 0)} />
      ))}
    </svg>
  )
}

/** Spec §6.1 三大門派風格切換器: Wudang, Shaolin and Emei looks and cues for every practice. */
export function Styles({ settings, onChange, onBack }: StylesProps) {
  const { t } = useI18n()
  return (
    <main className="page styles">
      <ScreenHeader title={t('styles.title')} onBack={onBack} />
      <p className="learn__intro">{t('styles.intro')}</p>

      <ul className="style-list" aria-label={t('styles.pick')}>
        {PRACTICE_STYLES.map((style) => {
          const isOn = settings.style === style
          const ratio = STYLE_RATIOS[style]
          const hasRatio = sameRatio(settings.ratio, ratio)
          return (
            <li key={style} className={`style-card style-card--${style}${isOn ? ' is-on' : ''}`}>
              <h2>
                {t(`style.${style}.name`)}
                {isOn && <span className="style-card__on">{t('styles.current')}</span>}
              </h2>
              <p className="style-card__motto">{t(`style.${style}.motto`)}</p>
              <StylePreview style={style} />
              <p>{t(`style.${style}.desc`)}</p>
              <p className="muted small">{t('styles.breath', { ...ratio })}</p>
              <div className="routine-card__actions">
                <button
                  type="button"
                  className={isOn ? 'btn' : 'btn btn--primary'}
                  aria-pressed={isOn}
                  onClick={() => onChange(parseSettings({ ...settings, style }))}
                >
                  {t('styles.use')}
                </button>
                <button type="button" className="btn" disabled={hasRatio} onClick={() => onChange(parseSettings({ ...settings, ratio }))}>
                  {t(hasRatio ? 'styles.applied' : 'styles.apply')}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="muted small liumai__note">{t('styles.note')}</p>
    </main>
  )
}
