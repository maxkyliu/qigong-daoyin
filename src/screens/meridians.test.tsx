import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { supportsWebGL } from '../lib/device'
import { DEFAULT_SETTINGS } from '../lib/settings'
import { Meridians } from './Meridians'

// jsdom has no WebGL: pretend the device has it, and stand in for the three.js scene
vi.mock('../lib/device', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/device')>()),
  supportsWebGL: vi.fn(() => true),
}))
vi.mock('../components/Meridians3D', () => ({
  default: ({ visibleIds, selectedId }: { visibleIds: readonly string[]; selectedId: string }) => (
    <div data-testid="meridians3d" data-visible={visibleIds.join(',')} data-selected={selectedId} />
  ),
}))

const renderMap = (props: Partial<Parameters<typeof Meridians>[0]> = {}) => {
  const onSword = vi.fn()
  const onCardFinish = vi.fn()
  render(
    <I18nProvider lang="zh-Hant">
      <Meridians hour={10} onSword={onSword} onAtlas={vi.fn()} onClock={vi.fn()} onBack={vi.fn()} settings={QUIET} onCardFinish={onCardFinish} {...props} />
    </I18nProvider>,
  )
  return { onSword, onCardFinish }
}

const QUIET = { ...DEFAULT_SETTINGS, sound: false, vibration: false, voice: false }

const chip = (name: string) => within(screen.getByRole('group', { name: '選擇經脈' })).getByRole('button', { name: new RegExp(name) })
const card = () => document.querySelector('.meridian-card') as HTMLElement
const breathCard = () => screen.getByRole('region', { name: '臟腑意念導引卡' })

describe('十二正經與臟腑 map', () => {
  beforeEach(() => vi.mocked(supportsWebGL).mockReturnValue(true))

  test('opens on the channel at its peak this hour (巳時 → 脾經) and lights it in 3D', async () => {
    renderMap()
    const scene = await screen.findByTestId('meridians3d')
    expect(scene).toHaveAttribute('data-selected', 'SP')
    expect(scene.getAttribute('data-visible')?.split(',')).toHaveLength(12)
    expect(within(card()).getByRole('heading', { name: /足太陰脾經/ })).toBeInTheDocument()
    expect(within(card()).getByText('當令')).toBeInTheDocument()
    expect(within(card()).getByText('巳時 09:00–11:00')).toBeInTheDocument()
    expect(chip('脾')).toHaveAttribute('aria-pressed', 'true')
  })

  test('a group filter shows its three channels and moves the selection into the group', async () => {
    renderMap()
    fireEvent.click(screen.getByRole('button', { name: '手三陽' }))
    const scene = await screen.findByTestId('meridians3d')
    expect(scene).toHaveAttribute('data-visible', 'LI,SI,TE')
    expect(scene).toHaveAttribute('data-selected', 'LI')
    expect(within(screen.getByRole('group', { name: '選擇經脈' })).getAllByRole('button')).toHaveLength(3)
    expect(within(card()).getByText(/由手走頭/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '全部' }))
    expect(within(screen.getByRole('group', { name: '選擇經脈' })).getAllByRole('button')).toHaveLength(12)
    expect(scene).toHaveAttribute('data-selected', 'LI') // stays where it was
  })

  test('a foot channel lists its key points; a hand channel links to its 六脈神劍 sword', () => {
    const { onSword } = renderMap()
    fireEvent.click(chip('腎'))
    expect(within(card()).getByText('太溪')).toBeInTheDocument()
    expect(within(card()).queryByRole('button')).not.toBeInTheDocument()

    fireEvent.click(chip('肺'))
    fireEvent.click(within(card()).getByRole('button', { name: '看六脈神劍的手臂動畫' }))
    expect(onSword).toHaveBeenCalledWith('shaoshang')

    fireEvent.click(chip('三焦'))
    expect(within(card()).getByText(/無單一器官/)).toBeInTheDocument()
  })

  test('opens on a given channel, and without WebGL still lists the channels', () => {
    vi.mocked(supportsWebGL).mockReturnValue(false)
    renderMap({ initialId: 'KI' })
    expect(screen.queryByTestId('meridians3d')).not.toBeInTheDocument()
    expect(screen.getByText(/此裝置無法顯示立體人體/)).toBeInTheDocument()
    expect(within(card()).getByRole('heading', { name: /足少陰腎經/ })).toBeInTheDocument()
    expect(within(card()).queryByText('當令')).not.toBeInTheDocument()
  })

  describe('breathing cards', () => {
    beforeEach(() => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] }))
    afterEach(() => vi.useRealTimers())

    test('each channel has a card; the downward lung channel travels on the exhale', () => {
      renderMap({ initialId: 'lu' })
      expect(within(breathCard()).getByText(/中府 → 少商 · 呼氣時沿經而行/)).toBeInTheDocument()
      fireEvent.click(chip('腎'))
      expect(within(breathCard()).getByText(/湧泉 → 陰谷 · 吸氣時沿經而行/)).toBeInTheDocument()
    })

    test('six breaths run with the instruction shown over the figure, then the session is handed on', () => {
      const { onCardFinish } = renderMap({ initialId: 'ki' })
      fireEvent.click(within(breathCard()).getByRole('button', { name: /跟著呼吸/ }))
      expect(screen.getByText('第 1 / 6 次')).toBeInTheDocument()
      expect(screen.getAllByText(/意念從腳心湧泉出發/).length).toBeGreaterThan(1) // card line and live caption
      act(() => vi.advanceTimersByTime(4_100))
      expect(screen.getAllByText(/意念沉回腳心/).length).toBeGreaterThan(1)
      act(() => vi.advanceTimersByTime(60_000))
      expect(onCardFinish).toHaveBeenCalledWith('KI', 6)
    })

    test('stopping after two breaths saves two; picking another channel cancels without saving', () => {
      const { onCardFinish } = renderMap({ initialId: 'ki' })
      const start = () => fireEvent.click(within(breathCard()).getByRole('button', { name: /跟著呼吸/ }))
      start()
      act(() => vi.advanceTimersByTime(20_500))
      fireEvent.click(screen.getByRole('button', { name: '結束' }))
      expect(onCardFinish).toHaveBeenCalledWith('KI', 2)

      onCardFinish.mockClear()
      start()
      act(() => vi.advanceTimersByTime(25_000))
      fireEvent.click(chip('肝'))
      expect(screen.queryByText(/第 \d \/ 6 次/)).not.toBeInTheDocument()
      expect(onCardFinish).not.toHaveBeenCalled()
    })
  })
})
