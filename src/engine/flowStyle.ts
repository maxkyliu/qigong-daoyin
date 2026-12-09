import { FIVE_ELEMENT_COLORS, type PracticeStyle } from '../data/styles'
import type { FlowColor } from './types'

/** How a style moves and sizes the flowing particles. */
export interface FlowMotion {
  /** Trail spacing, times the default: Shaolin's trail is short and dense. */
  readonly spacing: number
  /** Side-to-side shimmer, in figure units. */
  readonly wobble: number
  /** Width of Wudang's double strand (太極雙圓), in figure units; 0 for none. */
  readonly helix: number
  /** Particle size, times the default. */
  readonly size: number
  /** Acupoint ripples: duration and size, times the default. */
  readonly ripple: number
}

export const FLOW_MOTION: Readonly<Record<PracticeStyle, FlowMotion>> = {
  classic: { spacing: 1, wobble: 2.2, helix: 0, size: 1, ripple: 1 },
  wudang: { spacing: 1.3, wobble: 0, helix: 7, size: 0.9, ripple: 1.4 },
  shaolin: { spacing: 0.55, wobble: 0, helix: 0, size: 1.35, ripple: 0.7 },
  emei: { spacing: 1, wobble: 1.2, helix: 0, size: 1, ripple: 1.6 },
}

const CLASSIC: Record<FlowColor, { head: string; tail: string }> = {
  yang: { head: '#ffe08a', tail: '#f08a24' },
  yin: { head: '#b8fff0', tail: '#2ba6c4' },
  neutral: { head: '#fff4dc', tail: '#f6c453' },
}

/** Wudang's two strands: pale silver and jade, yin and yang turning round each other. */
const WUDANG = ['#e9f1ff', '#3dd6b0'] as const
const SHAOLIN = { head: '#fff1c1', tail: '#e4472b' } as const

/** The colour of particle `i` of a trail; `time` lets Emei's five lights travel along it. */
export function particleColor(style: PracticeStyle, color: FlowColor, i: number, time: number): string {
  switch (style) {
    case 'wudang':
      return WUDANG[i % 2]
    case 'shaolin':
      return i < 4 ? SHAOLIN.head : SHAOLIN.tail
    case 'emei':
      return FIVE_ELEMENT_COLORS[(i + Math.floor(time * 2)) % FIVE_ELEMENT_COLORS.length]
    default:
      return i < 3 ? CLASSIC[color].head : CLASSIC[color].tail
  }
}

/** In 3D each channel keeps its own colour in the classic style; the other styles recolour its particles. */
export const particleColor3D = (style: PracticeStyle, channelColor: string, k: number): string =>
  style === 'classic' ? channelColor : particleColor(style, 'neutral', k, 0)

/** The colour of a ripple where the flow reaches a point. */
export function rippleColor(style: PracticeStyle, color: FlowColor, n: number): string {
  if (style === 'emei') return FIVE_ELEMENT_COLORS[n % FIVE_ELEMENT_COLORS.length]
  return particleColor(style, color, 0, 0)
}

/** Sideways offset of particle `i` across the path: Wudang's two strands cross back and forth. */
export function helixOffset(style: PracticeStyle, i: number, time: number): number {
  const { helix } = FLOW_MOTION[style]
  if (helix === 0) return 0
  const side = i % 2 === 0 ? 1 : -1
  return side * helix * Math.sin(i * 0.45 + time * 1.6)
}
