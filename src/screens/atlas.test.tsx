import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { ACUPOINTS } from '../data/acupoints'
import { ATLAS, ATLAS_GROUPS } from '../data/atlas'
import { findSword } from '../data/liumai'
import { ROUTINES } from '../data/routines'
import { I18nProvider } from '../i18n/I18nProvider'
import { Atlas } from './Atlas'

describe('atlas data', () => {
  test('15 channels: 任督, the six other extra vessels, the six hand channels, the kidney channel', () => {
    expect(ATLAS.filter((c) => c.group === 'renDu')).toHaveLength(2)
    expect(ATLAS.filter((c) => c.group === 'extra')).toHaveLength(6)
    expect(ATLAS.filter((c) => c.group === 'hand')).toHaveLength(6)
    expect(ATLAS.filter((c) => c.group === 'leg').map((c) => c.id)).toEqual(['kidney'])
    expect(new Set(ATLAS.map((c) => c.id)).size).toBe(ATLAS.length)
    ATLAS_GROUPS.forEach((g) => expect(ATLAS.some((c) => c.group === g)).toBe(true))
  })

  test('every listed point exists, and every link opens a real routine or sword', () => {
    ATLAS.forEach((c) => {
      c.pointIds.forEach((id) => expect(ACUPOINTS.has(id), `${c.id}: ${id}`).toBe(true))
      if (c.link.route === 'practice') expect(ROUTINES.some((r) => r.id === c.link.arg), c.id).toBe(true)
      else expect(findSword(c.link.arg).id, c.id).toBe(c.link.arg)
    })
  })

  test('the master table’s 11 channels carry nerves and functions, and its key points', () => {
    const withFacts = ATLAS.filter((c) => c.nerve && c.benefit).map((c) => c.id)
    expect(withFacts).toHaveLength(11)
    expect(withFacts).toEqual(expect.arrayContaining(['du', 'ren', 'dai', 'chong', 'kidney']))
    const points = (id: string) => ATLAS.find((c) => c.id === id)?.pointIds
    expect(points('dai')).toEqual(['daimai', 'wushu', 'weidao'])
    expect(points('chong')).toEqual(expect.arrayContaining(['yinjiao', 'qixue', 'henggu', 'youmen']))
    expect(points('kidney')).toEqual(['yongquan', 'taixi', 'yingu'])
    ;['baihui', 'dazhui', 'mingmen', 'weilu'].forEach((id) => expect(points('du')).toContain(id))
    ;['danzhong', 'shenque', 'guanyuan', 'huiyin'].forEach((id) => expect(points('ren')).toContain(id))
  })

  test('all eight extra vessels name their confluent point', () => {
    expect(ATLAS.filter((c) => c.confluent).map((c) => c.id)).toEqual([
      'du',
      'ren',
      'chong',
      'dai',
      'yangqiao',
      'yinqiao',
      'yangwei',
      'yinwei',
    ])
  })
})

describe('Atlas screen', () => {
  test('a channel opens to its route and points table and links to its animation', () => {
    const onOpen = vi.fn()
    render(
      <I18nProvider lang="zh-Hant">
        <Atlas onOpen={onOpen} onBack={vi.fn()} />
      </I18nProvider>,
    )
    expect(screen.getByRole('heading', { name: '手三陰・手三陽（六脈神劍）' })).toBeInTheDocument()
    const row = screen.getByText('手厥陰心包經').closest('details') as HTMLElement
    fireEvent.click(within(row).getByText('手厥陰心包經'))
    expect(within(row).getByText(/出脅部（天池）/)).toBeInTheDocument()
    const rows = within(row).getAllByRole('row')
    expect(rows).toHaveLength(7) // header + 6 key points
    expect(within(rows[3]).getByText(/寧心安神要穴/)).toBeInTheDocument() // 內關
    fireEvent.click(within(row).getByRole('button', { name: '看動畫' }))
    expect(onOpen).toHaveBeenCalledWith('liumai', 'zhongchong')

    const du = screen.getByText('督脈').closest('details') as HTMLElement
    expect(within(du).getByText('後溪（SI3）')).toBeInTheDocument()
    fireEvent.click(within(du).getByRole('button', { name: '看動畫' }))
    expect(onOpen).toHaveBeenLastCalledWith('practice', 'xiaozhoutian')

    expect(screen.getByRole('heading', { name: '足少陰腎經（湧泉接地）' })).toBeInTheDocument()
    const kidney = screen.getByText('足少陰腎經').closest('details') as HTMLElement
    expect(within(kidney).getByText('現代神經解剖對應')).toBeInTheDocument()
    expect(within(kidney).getByText('脛神經、腰骶神經叢')).toBeInTheDocument()
    expect(within(kidney).getByText('傳統功效')).toBeInTheDocument()
    expect(within(kidney).getByText(/內踝尖與跟腱之間/)).toBeInTheDocument() // 太溪
    fireEvent.click(within(kidney).getByRole('button', { name: '看動畫' }))
    expect(onOpen).toHaveBeenLastCalledWith('practice', 'bamai3')
  })
})
