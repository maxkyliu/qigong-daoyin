import { en } from './en'
import { zhHant, type MessageKey } from './zh-Hant'

export type Lang = 'zh-Hant' | 'en'
export const LANGS: readonly Lang[] = ['zh-Hant', 'en']
export const DEFAULT_LANG: Lang = 'zh-Hant'

const DICTS: Record<Lang, Record<MessageKey, string>> = { 'zh-Hant': zhHant, en }

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (LANGS as readonly string[]).includes(v)
}

/** Looks up `key` and fills `{name}` placeholders from `vars`. */
export function translate(lang: Lang, key: MessageKey, vars: Readonly<Record<string, string | number>> = {}): string {
  const template = DICTS[lang][key] ?? DICTS[DEFAULT_LANG][key] ?? key
  return template.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m))
}

export type { MessageKey }
