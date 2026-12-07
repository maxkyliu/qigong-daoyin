import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { translate, type Lang, type MessageKey } from './translate'

interface I18nValue {
  readonly lang: Lang
  readonly t: (key: MessageKey, vars?: Readonly<Record<string, string | number>>) => string
  /** Picks the right half of inline bilingual data. */
  readonly pick: (text: { readonly zh: string; readonly en: string }) => string
}

const I18nContext = createContext<I18nValue | null>(null)

interface I18nProviderProps {
  lang: Lang
  children: ReactNode
}

export function I18nProvider({ lang, children }: I18nProviderProps) {
  useEffect(() => {
    document.documentElement.lang = lang === 'zh-Hant' ? 'zh-Hant-TW' : 'en'
  }, [lang])

  const t = useCallback<I18nValue['t']>((key, vars) => translate(lang, key, vars), [lang])
  const pick = useCallback<I18nValue['pick']>((text) => (lang === 'en' ? text.en : text.zh), [lang])
  const value = useMemo(() => ({ lang, t, pick }), [lang, t, pick])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
