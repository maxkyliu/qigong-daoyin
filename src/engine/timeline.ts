import type { BreathRatio, LoopBarSpec, Routine, RoutineStep, Timeline, TimelineSample, TimelineSegment } from './types'

/** Pace of one 百會 circle, slow enough to follow with the mind. */
export const SECS_PER_CIRCLE = 1.2

/** Circles each way for the 百會 swirl (spec §3.2: 3 / 6 / 9); 0 turns the swirl off. */
export const SWIRL_CIRCLE_OPTIONS = [0, 3, 6, 9] as const
export type SwirlCircles = (typeof SWIRL_CIRCLE_OPTIONS)[number]

export function stepDuration(step: RoutineStep, ratio: BreathRatio, swirlCircles: SwirlCircles = 3): number {
  if (step.fixedSecs !== undefined) return step.fixedSecs
  switch (step.phase) {
    case 'inhale':
      return ratio.inhale
    case 'hold':
      return ratio.hold
    case 'exhale':
      return ratio.exhale
    case 'circle':
      // the swirl follows the brief hold at 百會: no hold (e.g. 4-0-6) or "off" means no swirl
      if (ratio.hold === 0) return 0
      // clockwise, then the same number counter-clockwise
      return Math.round(swirlCircles * 2 * SECS_PER_CIRCLE * 10) / 10
    default:
      return ratio.inhale + ratio.exhale
  }
}

function validate(ratio: BreathRatio, cycles: number): void {
  if (!(ratio.inhale > 0) || !(ratio.exhale > 0)) throw new RangeError('inhale and exhale must be > 0')
  if (!(ratio.hold >= 0)) throw new RangeError('hold must be >= 0')
  if (!Number.isInteger(cycles) || cycles < 1) throw new RangeError('cycles must be a positive integer')
}

/** Lays out prepare → N × cycle → close as contiguous segments. Zero-length steps are dropped. */
export interface TimelineOptions {
  /** Include the opening preparation (default true); later stages of a continuous run skip it. */
  readonly prepare?: boolean
  /** Include the closing (default true); earlier stages of a continuous run skip it. */
  readonly close?: boolean
}

export function buildTimeline(
  routine: Routine,
  ratio: BreathRatio,
  cycles: number,
  swirlCircles: SwirlCircles = 3,
  { prepare = true, close = true }: TimelineOptions = {},
): Timeline {
  validate(ratio, cycles)

  const ordered: ReadonlyArray<{ step: RoutineStep; cycle: number }> = [
    ...(prepare ? [{ step: routine.prepare, cycle: -1 }] : []),
    ...Array.from({ length: cycles }, (_, c) => routine.cycle.map((step) => ({ step, cycle: c }))).flat(),
    ...(close ? [{ step: routine.close, cycle: cycles }] : []),
  ]

  const segments = ordered
    .map((o) => ({ ...o, duration: stepDuration(o.step, ratio, swirlCircles) }))
    .filter((o) => o.duration > 0)
    .reduce<TimelineSegment[]>((acc, o) => {
      const prev = acc.at(-1)
      const start = prev ? prev.start + prev.duration : 0
      return [...acc, { step: o.step, cycle: o.cycle, start, duration: o.duration }]
    }, [])

  const last = segments.at(-1)
  return { segments, total: last ? last.start + last.duration : 0, cycles }
}

export function sampleTimeline(timeline: Timeline, t: number): TimelineSample {
  const { segments, total } = timeline
  if (t >= total) {
    const segmentIndex = segments.length - 1
    return { segmentIndex, segment: segments[segmentIndex], progress: 1, remaining: 0, finished: true }
  }
  const time = Math.max(0, t)
  const found = segments.findIndex((s) => time < s.start + s.duration)
  const segmentIndex = found === -1 ? segments.length - 1 : found
  const segment = segments[segmentIndex]
  const elapsed = time - segment.start
  return {
    segmentIndex,
    segment,
    progress: Math.min(1, elapsed / segment.duration),
    remaining: segment.duration - elapsed,
    finished: false,
  }
}

/** How far along each segment the flow is: 1 for segments already passed, 0 for those ahead. */
export function segmentFills(bar: LoopBarSpec, sample: TimelineSample): number[] {
  const current = bar.segments.findIndex((s) => s.stepId === sample.segment.step.id)
  if (current < 0) {
    const isOver = sample.finished || sample.segment.step.phase === 'close'
    return bar.segments.map(() => (isOver ? 1 : 0))
  }
  return bar.segments.map((_, i) => (i < current ? 1 : i === current ? sample.progress : 0))
}

export interface SwirlCircle {
  readonly direction: 'cw' | 'ccw'
  /** 1-based circle number within the current direction. */
  readonly circle: number
}

/** Which circle of the 百會 swirl the flow is on: N clockwise in the first half, N counter-clockwise in the second. */
export function swirlCircle(progress: number, circles: number): SwirlCircle {
  const p = Math.min(1, Math.max(0, progress))
  const isCw = p < 0.5
  const within = isCw ? p * 2 : (p - 0.5) * 2
  return { direction: isCw ? 'cw' : 'ccw', circle: Math.min(circles, Math.floor(within * circles) + 1) }
}
