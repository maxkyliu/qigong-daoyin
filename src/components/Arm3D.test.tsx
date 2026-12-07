import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import Arm3D from './Arm3D'

// jsdom has no WebGL: stand in for the renderer only; the rest is real three.js
const renderer = vi.hoisted(() => ({ render: vi.fn(), dispose: vi.fn(), fail: false }))
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: class {
    constructor() {
      if (renderer.fail) throw new Error('no WebGL')
    }
    setPixelRatio() {}
    setSize() {}
    render = renderer.render
    dispose = renderer.dispose
  },
}))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  renderer.fail = false
  vi.clearAllMocks()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Arm3D', () => {
  test('draws, follows the selected sword, turns by drag and cleans up', () => {
    const { container, rerender, unmount } = render(<Arm3D selectedId="zhongchong" reducedMotion={false} onUnsupported={vi.fn()} />)
    act(() => vi.advanceTimersByTime(200))
    expect(renderer.render.mock.calls.length).toBeGreaterThan(5)
    rerender(<Arm3D selectedId="shaoze" reducedMotion={false} onUnsupported={vi.fn()} />)

    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    canvas.setPointerCapture = vi.fn()
    act(() => {
      canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, pointerId: 1 }))
      canvas.dispatchEvent(new PointerEvent('pointermove', { clientX: 70, pointerId: 1 }))
      canvas.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }))
      vi.advanceTimersByTime(100)
    })
    unmount()
    expect(renderer.dispose).toHaveBeenCalled()
  })

  test('reports when WebGL cannot start', () => {
    renderer.fail = true
    const onUnsupported = vi.fn()
    render(<Arm3D selectedId="shaoshang" reducedMotion onUnsupported={onUnsupported} />)
    expect(onUnsupported).toHaveBeenCalled()
  })
})
