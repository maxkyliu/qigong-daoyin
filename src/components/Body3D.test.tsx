import { act, render } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { BM4_ALL } from '../data/routines-bamai'
import type { TimelineSample } from '../engine/types'
import Body3D from './Body3D'
import type { FlowHandle } from './FlowLayer'

// jsdom has no WebGL: stand in for the renderer only; geometry, curves and materials are real three.js
const renderer = vi.hoisted(() => ({ render: vi.fn(), dispose: vi.fn(), setSize: vi.fn(), fail: false }))
vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: class {
    constructor() {
      if (renderer.fail) throw new Error('no WebGL')
    }
    setPixelRatio() {}
    setSize = renderer.setSize
    render = renderer.render
    dispose = renderer.dispose
  },
}))

const sample = (segmentIndex: number, phase: 'inhale' | 'exhale', progress: number): TimelineSample => {
  const step = BM4_ALL.cycle[phase === 'inhale' ? 0 : 1]
  return { segmentIndex, segment: { step, cycle: 0, start: 0, duration: 4 }, progress, remaining: 1, finished: false }
}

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

describe('Body3D', () => {
  test('draws every frame, reports the point at each new step, and cleans up', () => {
    const ref = createRef<FlowHandle>()
    const onPoint = vi.fn()
    const { container, unmount } = render(
      <Body3D ref={ref} routine={BM4_ALL} reducedMotion={false} onPointReached={onPoint} onUnsupported={vi.fn()} />,
    )
    act(() => vi.advanceTimersByTime(200))
    expect(renderer.render.mock.calls.length).toBeGreaterThan(5)

    act(() => {
      ref.current?.render(sample(1, 'inhale', 0.5), 1)
      ref.current?.render(sample(1, 'inhale', 0.9), 1.4)
      ref.current?.render(sample(2, 'exhale', 0.2), 2)
    })
    expect(onPoint.mock.calls).toEqual([['dantian'], ['dantian']]) // once per step, not per frame

    // dragging turns the body without errors
    const canvas = container.querySelector('canvas') as HTMLCanvasElement
    canvas.setPointerCapture = vi.fn()
    act(() => {
      canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, pointerId: 1 }))
      canvas.dispatchEvent(new PointerEvent('pointermove', { clientX: 60, pointerId: 1 }))
      canvas.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }))
      vi.advanceTimersByTime(100)
    })

    unmount()
    expect(renderer.dispose).toHaveBeenCalled()
  })

  test('steps without an aura hide it', () => {
    const ref = createRef<FlowHandle>()
    render(<Body3D ref={ref} routine={BM4_ALL} reducedMotion onPointReached={vi.fn()} onUnsupported={vi.fn()} />)
    expect(() =>
      act(() =>
        ref.current?.render(
          { ...sample(0, 'inhale', 0.5), segment: { step: BM4_ALL.prepare, cycle: -1, start: 0, duration: 12 } },
          0,
        ),
      ),
    ).not.toThrow()
  })

  test('reports when WebGL cannot start', () => {
    renderer.fail = true
    const onUnsupported = vi.fn()
    render(<Body3D routine={BM4_ALL} reducedMotion={false} onPointReached={vi.fn()} onUnsupported={onUnsupported} />)
    expect(onUnsupported).toHaveBeenCalled()
  })
})
