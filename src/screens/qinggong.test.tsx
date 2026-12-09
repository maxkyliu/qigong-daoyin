import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { Qinggong } from './Qinggong'

const renderPage = (lang: 'zh-Hant' | 'en' = 'zh-Hant') =>
  render(
    <I18nProvider lang={lang}>
      <Qinggong onBack={vi.fn()} />
    </I18nProvider>,
  )

describe('hard/soft qigong and qinggong page', () => {
  test('compares hard and soft qigong, with the breath-holding warning', () => {
    renderPage()
    const table = screen.getByRole('table')
    expect(within(table).getByRole('columnheader', { name: '硬氣功（外家）' })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: '軟氣功（內家）' })).toBeInTheDocument()
    expect(within(table).getAllByRole('row')).toHaveLength(6)
    expect(within(table).getByRole('row', { name: /注意/ })).toHaveTextContent('高血壓')
  })

  test('more nails share the weight: the danger clears as the count goes up', () => {
    renderPage()
    const slider = screen.getByRole('slider', { name: /釘子/ })
    fireEvent.change(slider, { target: { value: 0 } })
    expect(screen.getByText(/每根約 589 牛頓/)).toHaveTextContent('足以刺破皮膚')
    fireEvent.change(slider, { target: { value: 7 } })
    expect(screen.getByText(/每根約 0\.84 牛頓/)).toHaveTextContent('不會刺破皮膚')
  })

  test('bending the knees cuts the landing force; the presets set the cushioning', () => {
    renderPage()
    expect(screen.getByRole('button', { name: '直腿硬落' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('約體重的 13.0 倍')).toBeInTheDocument() // 0.6 m drop over 5 cm
    fireEvent.click(screen.getByRole('button', { name: '屈膝緩衝' }))
    expect(screen.getByText('約體重的 3.0 倍')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '跑酷翻滾' }))
    expect(screen.getByText('約體重的 2.0 倍')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '跑酷翻滾' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('the sliders change the drop and the cushioning', () => {
    renderPage('en')
    fireEvent.change(screen.getByRole('slider', { name: /Drop/ }), { target: { value: 1 } })
    fireEvent.change(screen.getByRole('slider', { name: /Cushioning/ }), { target: { value: 0.25 } })
    expect(screen.getByText('about 5.0× body weight')).toBeInTheDocument()
    expect(screen.getByText('4.4 m/s')).toBeInTheDocument()
    expect(screen.getByText('113 ms')).toBeInTheDocument()
    // no preset matches 25 cm
    expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0)
  })
})
