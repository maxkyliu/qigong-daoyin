import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { ZiwuClock } from './ZiwuClock'

// turn instantly, so each gesture starts from where the last one settled
vi.mock('../lib/device', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/device')>()),
  prefersReducedMotion: () => true,
}))

const renderClock = (props: Partial<Parameters<typeof ZiwuClock>[0]> = {}) => {
  const onMap = vi.fn()
  render(
    <I18nProvider lang="zh-Hant">
      <ZiwuClock nowHour={14.5} onMap={onMap} onBack={vi.fn()} {...props} />
    </I18nProvider>,
  )
  const dial = screen.getByRole('slider', { name: '子午流注時辰輪盤' })
  // jsdom lays nothing out: give the dial a 340 px box at the page origin
  dial.getBoundingClientRect = () => ({ left: 0, top: 0, width: 340, height: 340, right: 340, bottom: 340, x: 0, y: 0, toJSON: () => ({}) })
  return { onMap, dial }
}

const card = () => screen.getByRole('heading', { level: 2 }).closest('section') as HTMLElement
const shownChannel = () => within(card()).getByRole('heading', { level: 2 }).textContent

describe('子午流注 organ clock', () => {
  test('opens on the period now (未時 → 小腸經) with its advice', () => {
    const { dial } = renderClock()
    expect(shownChannel()).toBe('手太陽小腸經')
    expect(within(card()).getByText('當令')).toBeInTheDocument()
    expect(within(card()).getByText('吸收營養精華，分清泌濁。')).toBeInTheDocument()
    expect(dial).toHaveAttribute('aria-valuetext', '未時 13:00–15:00 手太陽小腸經')
    expect(screen.getByRole('button', { name: '回到現在' })).toBeDisabled()
  })

  test('arrow keys and the step buttons move a period at a time; 回到現在 comes back', () => {
    const { dial } = renderClock()
    fireEvent.keyDown(dial, { key: 'ArrowRight' })
    expect(shownChannel()).toBe('足太陽膀胱經')
    expect(within(card()).queryByText('當令')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '‹ 上一時辰' }))
    fireEvent.click(screen.getByRole('button', { name: '‹ 上一時辰' }))
    expect(shownChannel()).toBe('手少陰心經')
    fireEvent.click(screen.getByRole('button', { name: '回到現在' }))
    expect(shownChannel()).toBe('手太陽小腸經')
  })

  test('tapping a period picks it; dragging the dial picks the period it is turned to', () => {
    const { dial } = renderClock()
    // 未時 sits under the pointer, so the slot at the bottom is 丑時 (肝經)
    fireEvent.pointerDown(dial, { clientX: 170, clientY: 335, pointerId: 1 })
    fireEvent.pointerUp(dial, { clientX: 170, clientY: 335, pointerId: 1 })
    expect(shownChannel()).toBe('足厥陰肝經')

    // a quarter turn clockwise from 丑時 brings 戌時 (心包經) under the pointer
    fireEvent.pointerDown(dial, { clientX: 170, clientY: 5, pointerId: 1 })
    fireEvent.pointerMove(dial, { clientX: 335, clientY: 170, pointerId: 1 })
    fireEvent.pointerUp(dial, { clientX: 335, clientY: 170, pointerId: 1 })
    expect(shownChannel()).toBe('手厥陰心包經')
    expect(within(card()).getByText('內關')).toBeInTheDocument() // the point its advice names
  })

  test('opens on a given channel and links to it on the 3D map', () => {
    const { onMap } = renderClock({ initialId: 'KI' })
    expect(shownChannel()).toBe('足少陰腎經')
    expect(within(card()).getByText('湧泉')).toBeInTheDocument()
    fireEvent.click(within(card()).getByRole('button', { name: '在立體經絡圖上看這條經' }))
    expect(onMap).toHaveBeenCalledWith('KI')
  })
})
