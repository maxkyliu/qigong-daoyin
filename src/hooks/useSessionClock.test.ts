import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { useSessionClock } from './useSessionClock'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
})
afterEach(() => vi.useRealTimers())

test('runs, pauses without drifting, resumes and finishes', () => {
  const frames: number[] = []
  const { result } = renderHook(() => useSessionClock(3, (t) => frames.push(t)))
  expect(result.current.status).toBe('idle')

  act(() => result.current.start())
  act(() => vi.advanceTimersByTime(1000))
  expect(result.current.status).toBe('running')
  expect(frames.at(-1)).toBeGreaterThan(0.9)

  act(() => result.current.pause())
  const atPause = frames.at(-1) ?? 0
  act(() => vi.advanceTimersByTime(5000)) // time passes while paused
  expect(frames.at(-1)).toBe(atPause)

  act(() => result.current.resume())
  act(() => vi.advanceTimersByTime(2500))
  expect(result.current.status).toBe('done')
  expect(frames.at(-1)).toBe(3)
})

test('reset returns to idle and reports time 0', () => {
  const onFrame = vi.fn()
  const { result } = renderHook(() => useSessionClock(10, onFrame))
  act(() => result.current.start())
  act(() => vi.advanceTimersByTime(500))
  act(() => result.current.reset())
  expect(result.current.status).toBe('idle')
  expect(onFrame).toHaveBeenLastCalledWith(0)
})

test('seek jumps while running and while paused', () => {
  const frames: number[] = []
  const { result } = renderHook(() => useSessionClock(20, (t) => frames.push(t)))
  act(() => result.current.start())
  act(() => vi.advanceTimersByTime(5000))
  act(() => result.current.seek(1))
  expect(frames.at(-1)).toBe(1)
  act(() => vi.advanceTimersByTime(1000))
  expect(frames.at(-1)).toBeCloseTo(2, 1)

  act(() => result.current.pause())
  act(() => result.current.seek(10))
  expect(frames.at(-1)).toBe(10)
  expect(result.current.status).toBe('paused')
  act(() => result.current.resume())
  act(() => vi.advanceTimersByTime(500))
  expect(frames.at(-1)).toBeCloseTo(10.5, 1)
  act(() => result.current.seek(99))
  expect(frames.at(-1)).toBe(20)
})
