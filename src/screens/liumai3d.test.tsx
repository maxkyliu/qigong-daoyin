import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { I18nProvider } from '../i18n/I18nProvider'
import { LiuMai } from './LiuMai'

vi.mock('../lib/device', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/device')>()),
  supportsWebGL: vi.fn(() => true),
}))
vi.mock('../components/Arm3D', () => ({
  default: ({ selectedId, onUnsupported }: { selectedId: string; onUnsupported: () => void }) => (
    <button type="button" data-testid="arm3d" onClick={onUnsupported}>
      3D {selectedId}
    </button>
  ),
}))

const renderPage = () =>
  render(
    <I18nProvider lang="en">
      <LiuMai initialId="zhongchong" onBack={vi.fn()} onPractice={vi.fn()} />
    </I18nProvider>,
  )

describe('六脈 3D arm', () => {
  test('flat by default; the 3D view follows the chosen sword and hides the nerve switch', async () => {
    renderPage()
    expect(document.querySelector('.arm-figure')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: '3D view' }))
    expect(await screen.findByTestId('arm3d')).toHaveTextContent('3D zhongchong')
    expect(screen.queryByRole('button', { name: 'Show nerves' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Shaoze Sword/ }))
    expect(screen.getByTestId('arm3d')).toHaveTextContent('3D shaoze')
    fireEvent.click(screen.getByRole('button', { name: 'Flat view' }))
    expect(screen.getByRole('button', { name: 'Show nerves' })).toBeInTheDocument()
  })

  test('if 3D fails, the flat figure returns and the switch goes away', async () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: '3D view' }))
    fireEvent.click(await screen.findByTestId('arm3d'))
    expect(document.querySelector('.arm-figure')).not.toBeNull()
    expect(screen.queryByRole('button', { name: '3D view' })).not.toBeInTheDocument()
  })
})
