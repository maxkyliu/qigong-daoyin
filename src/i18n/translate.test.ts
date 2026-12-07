import { describe, expect, test } from 'vitest'
import { en } from './en'
import { isLang, translate } from './translate'
import { zhHant } from './zh-Hant'

describe('translate', () => {
  test('Traditional Chinese and English have the same keys, none empty', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(zhHant).sort())
    Object.values(en).forEach((v) => expect(v.trim()).not.toBe(''))
  })

  test('fills placeholders', () => {
    expect(translate('zh-Hant', 'practice.cycle', { n: 2, total: 9 })).toBe('第 2 / 9 周')
    expect(translate('en', 'practice.cycle', { n: 2, total: 9 })).toBe('Cycle 2 / 9')
  })

  test('leaves unknown placeholders untouched', () => {
    expect(translate('en', 'practice.cycle', { n: 1 })).toBe('Cycle 1 / {total}')
  })

  test('isLang guards stored values', () => {
    expect(isLang('zh-Hant')).toBe(true)
    expect(isLang('en')).toBe(true)
    expect(isLang('fr')).toBe(false)
    expect(isLang(null)).toBe(false)
  })
})
