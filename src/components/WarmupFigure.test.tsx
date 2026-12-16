import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WarmupFigure } from './WarmupFigure'

describe('WarmupFigure ink-wash style', () => {
  it('washes the robe light and the trousers dark, and leaves skin bare', () => {
    const { container } = render(<WarmupFigure move="weituo" amount={1} />)
    expect(container.querySelector('.wu-fig__part--robe .wu-fig__wash')).not.toBeNull()
    expect(container.querySelector('.wu-fig__part--trousers .wu-fig__wash')).not.toBeNull()
    expect(container.querySelector('.wu-fig__part--skin .wu-fig__wash')).toBeNull()
  })

  it('draws ink hair, blushed cheeks and a seal', () => {
    const { container } = render(<WarmupFigure move="tuotian" amount={0.5} />)
    expect(container.querySelectorAll('.wu-fig__hair circle')).toHaveLength(2)
    expect(container.querySelectorAll('.wu-fig__blush')).toHaveLength(2)
    expect(container.querySelector('.wu-fig__seal text')?.textContent).toBe('氣')
  })

  it('gives one blushed cheek in the side view', () => {
    const { container } = render(<WarmupFigure move="dagong" amount={1} />)
    expect(container.querySelectorAll('.wu-fig__blush')).toHaveLength(1)
  })

  it('keeps each figure’s brush filters its own, so thumbnails and the stage do not clash', () => {
    const { container } = render(
      <>
        <WarmupFigure move="weituo" amount={1} />
        <WarmupFigure move="heqi" amount={1} />
      </>,
    )
    const ids = [...container.querySelectorAll('filter')].map((f) => f.id)
    expect(ids).toHaveLength(6)
    expect(new Set(ids).size).toBe(6)
    const [first, second] = [...container.querySelectorAll('svg')]
    const brushOf = (svg: Element) => svg.querySelector('.wu-fig__ink')?.getAttribute('filter')
    expect(brushOf(first)).not.toBe(brushOf(second))
    expect(brushOf(first)).toBe(`url(#${first.querySelector('filter')?.id})`)
  })
})
