import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { BM3_LEGS, BM4_ALL } from '../data/routines-bamai'
import { I18nProvider } from '../i18n/I18nProvider'
import { supportsWebGL } from '../lib/device'
import { DEFAULT_SETTINGS } from '../lib/settings'
import { Practice } from './Practice'

// jsdom has no WebGL: pretend the device has it, and stand in for the three.js scene
vi.mock('../lib/device', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/device')>()),
  supportsWebGL: vi.fn(() => true),
}))
vi.mock('../components/Body3D', () => ({
  default: ({ onUnsupported }: { onUnsupported: () => void }) => (
    <button type="button" data-testid="body3d" onClick={onUnsupported}>
      3D scene
    </button>
  ),
}))

const settings = { ...DEFAULT_SETTINGS, sound: false, vibration: false, lang: 'en' as const }
const renderPractice = (routine = BM4_ALL) =>
  render(
    <I18nProvider lang="en">
      <Practice routine={routine} settings={settings} onFinish={vi.fn()} onExit={vi.fn()} />
    </I18nProvider>,
  )

describe('stage 4 360° view', () => {
  test('opens in 3D where WebGL works, and switches to the flat figure and back', async () => {
    renderPractice()
    expect(await screen.findByTestId('body3d')).toBeInTheDocument()
    expect(screen.getByText('Drag to turn')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Flat view' }))
    expect(document.querySelector('.body-figure--front')).not.toBeNull()
    expect(screen.queryByTestId('body3d')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '360° view' }))
    expect(await screen.findByTestId('body3d')).toBeInTheDocument()
  })

  test('if 3D fails to start, the flat figure stays and the switch goes away', async () => {
    renderPractice()
    fireEvent.click(await screen.findByTestId('body3d')) // the stand-in reports failure
    expect(document.querySelector('.body-figure--front')).not.toBeNull()
    expect(screen.queryByRole('button', { name: '360° view' })).not.toBeInTheDocument()
  })

  test('only stage 4 offers it', () => {
    vi.mocked(supportsWebGL).mockClear()
    renderPractice(BM3_LEGS)
    expect(screen.queryByRole('button', { name: /view/ })).not.toBeInTheDocument()
    expect(supportsWebGL).not.toHaveBeenCalled() // no WebGL probe for routines without a 3D view
  })
})
