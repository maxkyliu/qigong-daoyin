import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import { parseRoute, parseRouteArg } from './hooks/useHashRoute'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = ''
})

describe('App', () => {
  test('first launch shows the safety notice in Traditional Chinese, then home', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: '練習前請閱讀' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('zh-Hant-TW')

    fireEvent.click(screen.getByRole('button', { name: '我已了解，開始使用' }))
    expect(screen.getByRole('heading', { name: '氣功導引' })).toBeInTheDocument()
  })

  test('switching to English in settings persists and translates the UI', () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true }))
    window.location.hash = '#/settings'
    render(<App />)

    fireEvent.click(screen.getByRole('radio', { name: 'English' }))
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('qigong.settings.v1') ?? '{}').lang).toBe('en')
  })

  test('practice screen renders the figure and a start button', () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    window.location.hash = '#/practice'
    render(<App />)
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(screen.getByText('Baihui')).toBeInTheDocument()
  })

  test('a 八脈 stage opens from the URL on the front figure; unknown ids fall back to 小周天', () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    window.location.hash = '#/practice/bamai2'
    const { unmount } = render(<App />)
    expect(screen.getByRole('heading', { name: 'Eight Meridians 2 · Belt & arms' })).toBeInTheDocument()
    expect(screen.getByText('Laogong')).toBeInTheDocument()
    unmount()

    window.location.hash = '#/practice/nope'
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Microcosmic Orbit (Ren & Du)' })).toBeInTheDocument()
  })

  test('六脈神劍 opens from Home and from a link to one sword', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true }))
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '認識六脈' }))
    expect(await screen.findByRole('heading', { name: '六脈神劍', level: 1 })).toBeInTheDocument()
    unmount()

    window.location.hash = '#/liumai/guanchong'
    render(<App />)
    expect(screen.getByRole('heading', { name: '關衝劍' })).toBeInTheDocument()
  })

  test('研究怎麼說 opens from Home; after practice the self-check can go straight to an "after" pulse reading', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true }))
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '看研究' }))
    expect(await screen.findByRole('heading', { name: '研究怎麼說', level: 1 })).toBeInTheDocument()
    unmount()

    window.location.hash = '#/selfcheck'
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '儲存並量練習後心率' }))
    expect(screen.getByRole('radio', { name: '練習後' })).toHaveAttribute('aria-checked', 'true')
    expect(JSON.parse(localStorage.getItem('qigong.history.v1') ?? '[]')).toHaveLength(1)
  })

  test('the pathways & acupoints table opens from Home and links back into a 六脈 sword', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Pathways & acupoints' }))
    expect(await screen.findByRole('heading', { name: 'Pathways & acupoints', level: 1 })).toBeInTheDocument()
    const row = screen.getByText('Small intestine channel (hand taiyang)').closest('details') as HTMLElement
    fireEvent.click(within(row).getByText('Small intestine channel (hand taiyang)'))
    fireEvent.click(within(row).getByRole('button', { name: 'Animate' }))
    expect(await screen.findByRole('heading', { name: 'Shaoze Sword' })).toBeInTheDocument()
  })

  test('the twelve-channel map opens from Home and links into a 六脈 sword', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    render(<App />)
    expect(screen.getByText(/is at its peak/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Open the map' }))
    expect(await screen.findByRole('heading', { name: 'Twelve channels & organs', level: 1 })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Lungs/ }))
    fireEvent.click(screen.getByRole('button', { name: 'See its Six Meridian Sword arm animation' }))
    expect(await screen.findByRole('heading', { name: 'Shaoshang Sword' })).toBeInTheDocument()
  })

  test('the organ clock opens from Home and from the map, and links back to the map', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Organ clock' }))
    expect(await screen.findByRole('heading', { name: 'Organ clock (子午流注)', level: 1 })).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Organ clock dial' }), { key: 'ArrowRight' })
    const channel = screen.getByRole('heading', { level: 2 }).textContent
    fireEvent.click(screen.getByRole('button', { name: 'See this channel on the 3D map' }))
    expect(await screen.findByRole('heading', { name: 'Twelve channels & organs', level: 1 })).toBeInTheDocument()
    expect(document.querySelector('.meridian-card h2')).toHaveTextContent(channel as string)
    fireEvent.click(screen.getByRole('button', { name: 'Organ clock →' }))
    expect(await screen.findByRole('heading', { name: 'Organ clock (子午流注)', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(channel as string)
  })

  test('the six healing sounds open from Home', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    render(<App />)
    const card = screen.getByRole('region', { name: 'Emei six healing sounds' })
    fireEvent.click(within(card).getByRole('button', { name: 'Start' }))
    expect(await screen.findByRole('heading', { name: 'Emei six healing sounds', level: 1 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: /噓 xū · Liver/ })).toBeInTheDocument()
  })

  test('a finished session is saved with the routine it practised', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en', sound: false, vibration: false, cycles: 1 }))
    window.location.hash = '#/practice/bamai3'
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(60_000)) // prepare + one cycle + close
    vi.useRealTimers()
    fireEvent.click(await screen.findByRole('button', { name: 'Save and return' }))
    expect(JSON.parse(localStorage.getItem('qigong.history.v1') ?? '[]')[0]).toMatchObject({ routineId: 'bamai3', cycles: 1 })
    expect(await screen.findByText(/Last session: .*Eight Meridians 3 · Legs · 1 cycles/)).toBeInTheDocument()
  })

  test('the Orbit offers the Yijinjing warm-up first; a finished warm-up is saved and leads back to the Orbit', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en', sound: false, vibration: false }))
    window.location.hash = '#/practice/bamai1'
    const { unmount } = render(<App />)
    expect(screen.queryByRole('button', { name: /Warm up with Yijinjing first/ })).not.toBeInTheDocument()
    unmount()

    window.location.hash = '#/practice/xiaozhoutian'
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /Warm up with Yijinjing first/ }))
    await act(async () => {}) // the hash change
    expect(screen.getByRole('heading', { name: 'Yijinjing warm-up', level: 1 })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Start the warm-up/ }))
    act(() => vi.advanceTimersByTime(300_000))
    vi.useRealTimers()
    expect(JSON.parse(localStorage.getItem('qigong.history.v1') ?? '[]')[0]).toMatchObject({ routineId: 'yjj-warmup', cycles: 6 })
    fireEvent.click(screen.getByRole('button', { name: 'On to the Microcosmic Orbit' }))
    expect(await screen.findByRole('button', { name: 'Start' })).toBeInTheDocument()
    expect(window.location.hash).toBe('#/practice/xiaozhoutian')
  })

  test('Home opens the hard qigong and qinggong page from the research card', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    window.location.hash = '#/'
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Hard qigong & qinggong' }))
    expect(await screen.findByRole('heading', { name: 'Hard qigong, soft qigong and qinggong', level: 1 })).toBeInTheDocument()
    expect(window.location.hash).toBe('#/physics')
  })

  test('a feature page links to its research note', async () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true, lang: 'en' }))
    window.location.hash = '#/physics'
    render(<App />)
    const links = screen.getAllByRole('link', { name: 'What the research says ›' })
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#/research/breath-hold-strain', '#/research/soft-landing'])
    window.location.hash = '#/research/soft-landing'
    await act(async () => window.dispatchEvent(new HashChangeEvent('hashchange')))
    expect(await screen.findByRole('article', { current: true })).toHaveTextContent('cushioning with the legs')
  })

  test('sources screen lists all ten references with safe external links', () => {
    localStorage.setItem('qigong.settings.v1', JSON.stringify({ safetyAccepted: true }))
    window.location.hash = '#/sources'
    render(<App />)
    expect(screen.getAllByRole('listitem')).toHaveLength(19)
    screen.getAllByRole('link').forEach((a) => expect(a).toHaveAttribute('rel', 'noopener noreferrer'))
  })
})

test('parseRoute falls back to home for unknown hashes', () => {
  expect(parseRoute('#/learn')).toBe('learn')
  expect(parseRoute('#/../../etc')).toBe('home')
  expect(parseRoute('')).toBe('home')
  expect(parseRoute('#/practice/bamai3')).toBe('practice')
})

test('parseRouteArg accepts short slugs only', () => {
  expect(parseRouteArg('#/practice/bamai3')).toBe('bamai3')
  expect(parseRouteArg('#/practice')).toBeUndefined()
  expect(parseRouteArg('#/practice/<script>')).toBeUndefined()
})
