import { FRONT_MIDLINE, pointIn } from '../data/acupoints'
import type { BodyView } from '../engine/types'

/** Default SVG viewBox of each figure. */
export const FIGURE_VIEWBOX: Record<BodyView, string> = {
  side: '40 20 230 590',
  front: '30 20 240 590',
  arm: '14 18 316 626',
}

export type Anchor = 'start' | 'middle' | 'end'

export interface LabelPlacement {
  readonly dx: number
  readonly dy: number
  readonly anchor: Anchor
}

/** Labels that would collide with a neighbour if drawn beside their point. */
const LABEL_OVERRIDES: Record<BodyView, Readonly<Record<string, LabelPlacement>>> = {
  side: {
    baihui: { dx: 0, dy: -12, anchor: 'middle' },
    dantian: { dx: 0, dy: 24, anchor: 'middle' },
  },
  front: {
    baihui: { dx: 0, dy: -10, anchor: 'middle' },
    shenshu: { dx: 0, dy: 13, anchor: 'middle' },
    shenque: { dx: -9, dy: -4, anchor: 'end' },
    zhongchong: { dx: -9, dy: 3, anchor: 'end' },
  },
  // fingertips: below the tip; face and chest points: towards the open side
  arm: {
    ...Object.fromEntries(
      ['shaoshang', 'shangyang', 'zhongchong', 'guanchong', 'shaochong', 'shaoze'].map((id) => [
        id,
        { dx: 0, dy: 15, anchor: 'middle' as const },
      ]),
    ),
    shaoze: { dx: -6, dy: 15, anchor: 'end' },
    shaochong: { dx: 4, dy: 15, anchor: 'start' },
    yingxiang: { dx: -9, dy: 3, anchor: 'end' },
    zhongfu: { dx: 0, dy: -9, anchor: 'middle' },
    tianzong: { dx: -9, dy: 3, anchor: 'end' },
    tianchi: { dx: -9, dy: 3, anchor: 'end' },
    jiquan: { dx: -9, dy: 3, anchor: 'end' },
  },
}

/** Drop the bracketed alias: 「人中（水溝）」 → 「人中」. */
export const shortName = (name: string): string => name.split(/[（(]/)[0].trim()

/** Side view: back points labelled to the left, front points to the right. Front view: midline left, limbs right. */
export function placeLabel(id: string, view: BodyView): LabelPlacement {
  const override = LABEL_OVERRIDES[view][id]
  if (override) return override
  const { x } = pointIn(id, view)
  // arm view: forearm/hand points label outward (right), upper-arm points into the armpit gap (left), face points right
  const isLeft = view === 'front' ? x <= FRONT_MIDLINE : view === 'arm' ? x > 150 && x < 240 : x < 150
  return isLeft ? { dx: -9, dy: 3, anchor: 'end' } : { dx: 9, dy: 3, anchor: 'start' }
}

