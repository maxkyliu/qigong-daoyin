import { Fragment } from 'react'
import { ScreenHeader } from '../components/ScreenHeader'
import { RATIO_PRESETS } from '../data/routines'
import { SWIRL_CIRCLE_OPTIONS } from '../engine/timeline'
import type { BreathRatio } from '../engine/types'
import { useI18n } from '../i18n/I18nProvider'
import type { Lang, MessageKey } from '../i18n/translate'
import { LIMITS, parseSettings, type ChineseVoice, type Settings } from '../lib/settings'

interface SettingsScreenProps {
  settings: Settings
  onChange: (s: Settings) => void
  /** Opens the 門派 style picker. */
  onStyles: () => void
  onBack: () => void
}

type ToggleKey = 'sound' | 'voice' | 'vibration'
const TOGGLES: readonly ToggleKey[] = ['sound', 'voice', 'vibration']
const CHINESE_VOICES: readonly ChineseVoice[] = ['yue', 'cmn']

export function SettingsScreen({ settings, onChange, onStyles, onBack }: SettingsScreenProps) {
  const { t } = useI18n()
  // every change passes through the same validator used for stored data
  const update = (patch: Partial<Settings>): void => onChange(parseSettings({ ...settings, ...patch }))
  const setRatio = (patch: Partial<BreathRatio>): void => update({ ratio: { ...settings.ratio, ...patch } })
  const isPreset = (r: BreathRatio): boolean =>
    r.inhale === settings.ratio.inhale && r.hold === settings.ratio.hold && r.exhale === settings.ratio.exhale

  const stepper = (label: MessageKey, value: number, min: number, max: number, set: (v: number) => void) => (
    <div className="stepper">
      <span>{t(label)}</span>
      <button type="button" aria-label="−" onClick={() => set(value - 1)} disabled={value <= min}>
        −
      </button>
      <output>{value}</output>
      <button type="button" aria-label="+" onClick={() => set(value + 1)} disabled={value >= max}>
        +
      </button>
    </div>
  )

  return (
    <main className="page">
      <ScreenHeader title={t('settings.title')} onBack={onBack} />

      <section className="settings-group">
        <h2>{t('settings.language')}</h2>
        <div className="segmented" role="radiogroup">
          {(['zh-Hant', 'en'] as const satisfies readonly Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={settings.lang === l}
              className={settings.lang === l ? 'on' : ''}
              onClick={() => update({ lang: l })}
            >
              {l === 'zh-Hant' ? '繁體中文' : 'English'}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-group">
        <h2>{t('settings.breath')}</h2>
        <div className="segmented">
          {RATIO_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={isPreset(p.ratio) ? 'on' : ''}
              aria-pressed={isPreset(p.ratio)}
              onClick={() => update({ ratio: p.ratio })}
            >
              {t(p.labelKey as MessageKey)}
            </button>
          ))}
        </div>
        {stepper('settings.inhale', settings.ratio.inhale, LIMITS.breathMin, LIMITS.breathMax, (v) => setRatio({ inhale: v }))}
        {stepper('settings.hold', settings.ratio.hold, 0, LIMITS.holdMax, (v) => setRatio({ hold: v }))}
        {stepper('settings.exhale', settings.ratio.exhale, LIMITS.breathMin, LIMITS.breathMax, (v) => setRatio({ exhale: v }))}
        {stepper('settings.cycles', settings.cycles, LIMITS.cyclesMin, LIMITS.cyclesMax, (v) => update({ cycles: v }))}
      </section>

      <section className="settings-group">
        <h2 id="swirl-label">{t('settings.swirl')}</h2>
        <div className="segmented" role="radiogroup" aria-labelledby="swirl-label">
          {SWIRL_CIRCLE_OPTIONS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={settings.swirlCircles === n}
              className={settings.swirlCircles === n ? 'on' : ''}
              onClick={() => update({ swirlCircles: n })}
            >
              {n === 0 ? t('settings.swirlOff') : n}
            </button>
          ))}
        </div>
        <p className="muted small">{t('settings.swirlHint')}</p>
      </section>

      <section className="settings-group">
        <h2>{t('settings.style')}</h2>
        <p className="settings-style">
          <span>{t(`style.${settings.style}.name`)}</span>
          <button type="button" className="btn btn--small" onClick={onStyles}>
            {t('settings.style.open')}
          </button>
        </p>
      </section>

      <section className="settings-group">
        {TOGGLES.map((k) => (
          <Fragment key={k}>
            <label className="toggle">
              <span>{t(`settings.${k}`)}</span>
              <input type="checkbox" checked={settings[k]} onChange={(e) => update({ [k]: e.target.checked })} />
            </label>
            {k === 'voice' && settings.voice && settings.lang === 'zh-Hant' && (
              <div className="settings-sub">
                <h3>{t('settings.chineseVoice')}</h3>
                <div className="segmented" role="radiogroup" aria-label={t('settings.chineseVoice')}>
                  {CHINESE_VOICES.map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={settings.chineseVoice === v}
                      className={settings.chineseVoice === v ? 'on' : ''}
                      onClick={() => update({ chineseVoice: v })}
                    >
                      {t(`voice.${v}`)}
                    </button>
                  ))}
                </div>
                <p className="muted small">{t(`settings.voiceHint.${settings.chineseVoice}`)}</p>
              </div>
            )}
          </Fragment>
        ))}
      </section>
    </main>
  )
}
