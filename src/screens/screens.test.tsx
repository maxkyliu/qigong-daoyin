import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { COURSES, XIAO_ZHOU_TIAN } from '../data/routines'
import { LIU_MAI_ROUTINES } from '../data/liumai'
import { BM1_AXIS, BM2_BELT_ARMS, BM4_ALL } from '../data/routines-bamai'
import { I18nProvider } from '../i18n/I18nProvider'
import type { Lang } from '../i18n/translate'
import { DEFAULT_SETTINGS } from '../lib/settings'
import { Home } from './Home'
import { Learn } from './Learn'
import { LiuMai } from './LiuMai'
import { Practice } from './Practice'
import { SelfCheck } from './SelfCheck'
import { SettingsScreen } from './SettingsScreen'

const renderIn = (ui: ReactElement, lang: Lang = 'zh-Hant') => render(<I18nProvider lang={lang}>{ui}</I18nProvider>)

describe('Home', () => {
  test('navigates to practice and learn, shows last session', () => {
    const go = vi.fn()
    renderIn(<Home go={go} style="classic" history={[{ endedAt: '2026-12-06T10:00:00Z', cycles: 9, feelings: [] }]} />, 'en')
    fireEvent.click(screen.getByRole('button', { name: 'Start practice' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'Learn the steps' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Legs and Yongquan/ }))
    expect(go.mock.calls).toEqual([
      ['practice', false, 'xiaozhoutian'],
      ['learn', false, 'xzt'],
      ['practice', false, 'bamai3'],
    ])
    expect(screen.getByText(/Last session: .*9 cycles/)).toBeInTheDocument()
  })
})

describe('Home practice history', () => {
  test('names the routine of the last session and counts finished 八脈 stages', () => {
    const history = [
      { endedAt: '2026-12-05T10:00:00Z', routineId: 'bamai2', cycles: 9, feelings: [] },
      { endedAt: '2026-12-06T10:00:00Z', routineId: 'bamai2', cycles: 6, feelings: [] },
      { endedAt: '2026-12-07T10:00:00Z', routineId: 'bamai3', cycles: 4, feelings: [] },
    ]
    renderIn(<Home go={vi.fn()} style="classic" history={history} />)
    expect(screen.getByText(/上次練習：.*八脈三・下肢湧泉・4 周/)).toBeInTheDocument()
    expect(screen.getByTitle('已完成 2 次')).toHaveTextContent('✓ 2')
    expect(screen.getByTitle('已完成 1 次')).toHaveTextContent('✓ 1')
  })
})

describe('Learn', () => {
  test('lists the five stages of 小周天', () => {
    const onPractice = vi.fn()
    renderIn(<Learn course={COURSES[0]} onBack={vi.fn()} onPractice={onPractice} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByRole('heading', { name: '第一階段：吸氣升脊' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '練這一段' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '開始跟隨動畫練習' }))
    expect(onPractice).toHaveBeenCalledWith('xiaozhoutian')
  })

  test('八脈 lists four stages, each practisable on its own', () => {
    const onPractice = vi.fn()
    renderIn(<Learn course={COURSES[1]} onBack={vi.fn()} onPractice={onPractice} />)
    expect(screen.getByRole('heading', { name: '開通八脈法功法步驟' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    fireEvent.click(screen.getAllByRole('button', { name: '練這一段' })[2])
    expect(onPractice).toHaveBeenLastCalledWith('bamai3')
    fireEvent.click(screen.getByRole('button', { name: '開始跟隨動畫練習' }))
    expect(onPractice).toHaveBeenLastCalledWith('bamai1')
  })
})

describe('SelfCheck', () => {
  test('"nothing in particular" is exclusive with the other feelings', () => {
    const onSave = vi.fn()
    renderIn(<SelfCheck onSave={onSave} />, 'en')
    fireEvent.click(screen.getByRole('button', { name: 'Warmth' }))
    fireEvent.click(screen.getByRole('button', { name: 'Relaxation' }))
    fireEvent.click(screen.getByRole('button', { name: 'Relaxation' })) // toggle off
    fireEvent.click(screen.getByRole('button', { name: 'Save and return' }))
    expect(onSave).toHaveBeenLastCalledWith(['warm'])

    fireEvent.click(screen.getByRole('button', { name: 'Nothing in particular' }))
    expect(screen.getByRole('button', { name: 'Warmth' })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Save and return' }))
    expect(onSave).toHaveBeenLastCalledWith(['none'])
  })
})

describe('SettingsScreen', () => {
  test('presets, steppers and toggles produce validated settings', () => {
    const onChange = vi.fn()
    renderIn(<SettingsScreen settings={DEFAULT_SETTINGS} onChange={onChange} onStyles={vi.fn()} onBack={vi.fn()} />, 'en')
    fireEvent.click(screen.getByRole('button', { name: 'Standard 4-2-6' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ ratio: { inhale: 4, hold: 2, exhale: 6 } }))

    const plus = screen.getAllByRole('button', { name: '+' })
    fireEvent.click(plus[3]) // cycles
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ cycles: 10 }))

    fireEvent.click(screen.getByRole('checkbox', { name: 'Voice prompts' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ voice: true }))
  })

  test('百會 circles can be set to off, 3, 6 or 9', () => {
    const onChange = vi.fn()
    renderIn(<SettingsScreen settings={DEFAULT_SETTINGS} onChange={onChange} onStyles={vi.fn()} onBack={vi.fn()} />, 'en')
    const group = screen.getByRole('radiogroup', { name: 'Baihui circles (each way)' })
    expect(within(group).getByRole('radio', { name: '3' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(within(group).getByRole('radio', { name: '9' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ swirlCircles: 9 }))
    fireEvent.click(within(group).getByRole('radio', { name: 'Off' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ swirlCircles: 0 }))
  })

  test('with voice on in Chinese, the voice can switch between Cantonese and Mandarin', () => {
    const onChange = vi.fn()
    renderIn(<SettingsScreen settings={{ ...DEFAULT_SETTINGS, voice: true }} onChange={onChange} onStyles={vi.fn()} onBack={vi.fn()} />)
    expect(screen.getByRole('radio', { name: '粵語（廣東話）' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: '國語' }))
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ chineseVoice: 'cmn' }))
  })
})

describe('Practice', () => {
  afterEach(() => vi.useRealTimers())

  test('start → pause → dizzy guidance → end', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const onFinish = vi.fn()
    const onExit = vi.fn()
    renderIn(
      <Practice
        routine={XIAO_ZHOU_TIAN}
        settings={{ ...DEFAULT_SETTINGS, ratio: { inhale: 4, hold: 2, exhale: 6 }, sound: false, vibration: false, lang: 'en' }}
        onFinish={onFinish}
        onExit={onExit}
      />,
      'en',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(13_000)) // past the 12 s preparation into the first inhale
    expect(screen.getByText('Inhale')).toBeInTheDocument()
    expect(screen.getByText('Cycle 1 / 9')).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(4_000)) // 4-2-6: the brief hold at Baihui
    expect(screen.getByText('Hold')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(2_000)) // then the Baihui swirl
    expect(screen.getByText('Circle')).toBeInTheDocument()
    expect(screen.getByText(/at Baihui 3 times clockwise, then 3 times counter-clockwise/)).toBeInTheDocument()
    expect(screen.getByText('Clockwise 1/3')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(4_000)) // 5 s into the 7.2 s swirl: second counter-clockwise circle
    expect(screen.getByText('Counter 2/3')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'I feel dizzy' }))
    expect(screen.getByRole('dialog', { name: 'Bring the fire down' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'I feel better' }))

    fireEvent.click(screen.getByRole('button', { name: 'End' }))
    expect(onExit).toHaveBeenCalled() // no full cycle done yet
    expect(onFinish).not.toHaveBeenCalled()
  })
})

describe('Practice — 八脈 stage 4', () => {
  afterEach(() => vi.useRealTimers())

  test('runs the aura breaths on the front figure', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    renderIn(
      <Practice
        routine={BM4_ALL}
        settings={{ ...DEFAULT_SETTINGS, sound: false, vibration: false, lang: 'en' }}
        onFinish={vi.fn()}
        onExit={vi.fn()}
      />,
      'en',
    )
    expect(document.querySelector('.body-figure--front')).not.toBeNull()
    // all eight vessels lit: backdrop channels on both sides of the body
    expect(document.querySelectorAll('.channel-lit').length).toBeGreaterThan(6)
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(13_000))
    expect(screen.getByText(/a soft field spreads outward/)).toBeInTheDocument()
    expect(document.querySelector('.aura')?.getAttribute('opacity')).toBe('1')
  })
})

describe('LiuMai', () => {
  test('picking a finger shows its channel, point and nerve, and practises that sword', () => {
    const onPractice = vi.fn()
    renderIn(<LiuMai onBack={vi.fn()} onPractice={onPractice} />)
    expect(screen.getByRole('heading', { name: '少商劍' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /少商劍/ })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: /中衝劍/ }))
    expect(screen.getByRole('heading', { name: '中衝劍' })).toBeInTheDocument()
    expect(screen.getByText('手厥陰心包經')).toBeInTheDocument()
    expect(screen.getByText('正中神經主幹')).toBeInTheDocument()
    expect(screen.getByText(/出脅部（天池）/)).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((li) => li.querySelector('strong')?.textContent)).toEqual([
      '天池',
      '曲澤',
      '內關',
      '大陵',
      '勞宮',
      '中衝',
    ])

    fireEvent.click(screen.getByRole('button', { name: '指尖吐納練習' }))
    expect(onPractice).toHaveBeenCalledWith('liumai-zhongchong')
  })

  test('opens on the sword from the URL; tapping a fingertip on the hand selects it', () => {
    renderIn(<LiuMai initialId="shaoze" onBack={vi.fn()} onPractice={vi.fn()} />, 'en')
    expect(screen.getByRole('heading', { name: 'Shaoze Sword' })).toBeInTheDocument()
    expect(document.querySelector('.lm-trace--yang')).not.toBeNull() // back-of-hand channel

    const tips = document.querySelectorAll('.lm-tip')
    expect(tips).toHaveLength(6)
    fireEvent.click(tips[0])
    expect(screen.getByRole('heading', { name: 'Shaoshang Sword' })).toBeInTheDocument()
  })

  test('fingertip breathing runs on the arm figure with the route lit and key points labelled', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    renderIn(
      <Practice
        routine={LIU_MAI_ROUTINES[2]}
        settings={{ ...DEFAULT_SETTINGS, sound: false, vibration: false, lang: 'en' }}
        onFinish={vi.fn()}
        onExit={vi.fn()}
      />,
      'en',
    )
    expect(document.querySelector('.body-figure--arm')).not.toBeNull()
    expect(document.querySelectorAll('.channel-lit').length).toBeGreaterThan(0)
    ;['Tianchi', 'Neiguan', 'Laogong', 'Zhongchong'].forEach((n) => expect(screen.getByText(n)).toBeInTheDocument())
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(9_000)) // past the 8 s preparation
    expect(screen.getByText(/into the fingertip/)).toBeInTheDocument()
    vi.useRealTimers()
  })
})

describe('Practice — 鵲橋 switch', () => {
  afterEach(() => vi.useRealTimers())
  const settings = { ...DEFAULT_SETTINGS, sound: false, vibration: false, lang: 'en' as const }
  const bridge = () => screen.getByTestId('bridge')

  test('off: the bridge joins only on the exhale; on: it stays joined, even before starting', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    renderIn(<Practice routine={XIAO_ZHOU_TIAN} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />, 'en')
    const toggle = screen.getByRole('button', { name: /Magpie Bridge/ })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(bridge()).not.toHaveClass('bridge--on')

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(13_000)) // inhale
    expect(bridge()).not.toHaveClass('bridge--on')
    act(() => vi.advanceTimersByTime(4_000 + 500)) // 4-0-6 has no swirl: straight into the exhale
    expect(screen.getByText('Exhale')).toBeInTheDocument()
    expect(bridge()).toHaveClass('bridge--on')
    expect(screen.getByText('Tongue on palate · Magpie Bridge')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'End' }))
  })

  test('switching it on keeps Ren and Du joined', () => {
    renderIn(<Practice routine={XIAO_ZHOU_TIAN} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />, 'en')
    fireEvent.click(screen.getByRole('button', { name: /Magpie Bridge/ }))
    expect(screen.getByRole('button', { name: /Magpie Bridge/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('always')).toBeInTheDocument()
    expect(bridge()).toHaveClass('bridge--on')
  })

  test('front-view routines have no bridge switch', () => {
    renderIn(<Practice routine={BM2_BELT_ARMS} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />, 'en')
    expect(screen.queryByRole('button', { name: /Magpie Bridge/ })).not.toBeInTheDocument()
  })
})

describe('Practice — replay and the 主軸連通 bar', () => {
  afterEach(() => vi.useRealTimers())
  const settings = { ...DEFAULT_SETTINGS, sound: false, vibration: false, lang: 'en' as const }

  test('replay jumps back to the start of the current step', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    renderIn(<Practice routine={XIAO_ZHOU_TIAN} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />, 'en')
    expect(screen.queryByRole('button', { name: /Replay this step/ })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(14_600)) // 2.6 s into the 4 s inhale
    expect(document.querySelector('.breath-dial')).toHaveTextContent('2')
    fireEvent.click(screen.getByRole('button', { name: /Replay this step/ }))
    act(() => vi.advanceTimersByTime(100))
    expect(screen.getByText('Inhale')).toBeInTheDocument()
    expect(document.querySelector('.breath-dial')).toHaveTextContent('4')
  })

  test('stage 1 fills up the Du vessel then down the Ren vessel and counts loops', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    renderIn(<Practice routine={BM1_AXIS} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />, 'en')
    expect(screen.getByRole('region', { name: 'Main axis connected' })).toBeInTheDocument()
    expect(screen.getByText('0 / 9 loops')).toBeInTheDocument()
    const fills = () => [...document.querySelectorAll<HTMLElement>('.loop-bar__fill')].map((el) => el.style.transform)

    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    act(() => vi.advanceTimersByTime(14_000)) // halfway up the spine
    const [du, ren] = fills()
    expect(Number(du.match(/[\d.]+/)?.[0])).toBeGreaterThan(0.3)
    expect(Number(ren.match(/[\d.]+/)?.[0])).toBe(0)

    act(() => vi.advanceTimersByTime(8_100)) // up 4 s + down 6 s done: one loop
    expect(screen.getByText('1 / 9 loops')).toBeInTheDocument()
  })

  test('other routines have no loop bar', () => {
    renderIn(<Practice routine={XIAO_ZHOU_TIAN} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />, 'en')
    expect(document.querySelector('.loop-bar')).toBeNull()
  })
})

describe('LiuMai — nerve overlay', () => {
  test('off by default; switched on, the selected channel’s nerves light up and are named', () => {
    renderIn(<LiuMai initialId="zhongchong" onBack={vi.fn()} onPractice={vi.fn()} />)
    expect(screen.queryByTestId('nerves')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '顯示神經走向' }))
    expect(screen.getByRole('button', { name: '顯示神經走向' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.querySelectorAll('.nerve')).toHaveLength(5)
    expect([...document.querySelectorAll('.nerve--on .nerve__label')].map((n) => n.textContent)).toEqual(['正中神經'])

    fireEvent.click(screen.getByRole('button', { name: /少商劍/ }))
    expect([...document.querySelectorAll('.nerve--on .nerve__label')].map((n) => n.textContent)).toEqual([
      '橈神經',
      '肌皮神經',
    ])
  })
})
