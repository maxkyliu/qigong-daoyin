import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { XIAO_ZHOU_TIAN } from '../data/routines'
import { I18nProvider } from '../i18n/I18nProvider'
import { DEFAULT_SETTINGS, type Settings } from '../lib/settings'
import { Practice } from './Practice'
import { Styles } from './Styles'

const renderStyles = (settings: Settings = DEFAULT_SETTINGS) => {
  const onChange = vi.fn()
  render(
    <I18nProvider lang="zh-Hant">
      <Styles settings={settings} onChange={onChange} onBack={vi.fn()} />
    </I18nProvider>,
  )
  return { onChange }
}

const card = (name: string) => screen.getByRole('heading', { level: 2, name: new RegExp(name) }).closest('li') as HTMLElement

describe('門派 style picker', () => {
  test('lists the app’s own style and the three schools, with the one in use marked', () => {
    renderStyles()
    const list = screen.getByRole('list', { name: '選擇門派風格' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(4)
    expect(within(card('本站風格')).getByText('使用中')).toBeInTheDocument()
    expect(within(card('武當內家')).getByText('以柔克剛、虛領頂勁、拳隨心境')).toBeInTheDocument()
    expect(within(card('少林外家')).getByText('外練筋骨皮、內練一口氣')).toBeInTheDocument()
    // each card previews its light with the practice's own colours
    expect(card('峨眉佛道雙修').querySelectorAll('.style-preview circle').length).toBeGreaterThan(10)
  })

  test('choosing a style keeps the breath ratio; the suggested ratio is applied only on request', () => {
    const { onChange } = renderStyles()
    fireEvent.click(within(card('少林外家')).getByRole('button', { name: '使用這個風格' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ style: 'shaolin', ratio: DEFAULT_SETTINGS.ratio }))
    fireEvent.click(within(card('武當內家')).getByRole('button', { name: '套用建議節奏' }))
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ style: 'classic', ratio: { inhale: 6, hold: 0, exhale: 8 } }),
    )
  })

  test('a ratio already in use cannot be applied again', () => {
    renderStyles()
    expect(within(card('本站風格')).getByRole('button', { name: '已是你的呼吸節奏' })).toBeDisabled()
  })
})

describe('practice in a style', () => {
  afterEach(() => vi.useRealTimers())

  const practise = (style: Settings['style']) =>
    render(
      <I18nProvider lang="zh-Hant">
        <Practice
          routine={XIAO_ZHOU_TIAN}
          settings={{ ...DEFAULT_SETTINGS, sound: false, vibration: false, style }}
          onFinish={vi.fn()}
          onExit={vi.fn()}
        />
      </I18nProvider>,
    )

  test('each breath carries the school’s cue', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    practise('shaolin')
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    expect(screen.getByText('少林外家')).toBeInTheDocument() // preparing: the name, no breath cue yet
    act(() => vi.advanceTimersByTime(12_500))
    expect(screen.getByText(/吸氣短而有力/)).toBeInTheDocument()
  })

  test('the app’s own style adds no cue', () => {
    practise('classic')
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    expect(document.querySelector('.style-cue')).toBeNull()
  })

  test('the flowing particles take the style’s colours', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    practise('emei')
    fireEvent.click(screen.getByRole('button', { name: '開始' }))
    act(() => vi.advanceTimersByTime(1_000))
    const fills = [...document.querySelectorAll('.flow-layer circle[fill]')].map((c) => c.getAttribute('fill'))
    expect(fills).toEqual(expect.arrayContaining(['#4fd18b', '#ff5a4e']))
  })
})
