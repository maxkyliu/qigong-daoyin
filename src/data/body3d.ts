import type { Routine } from '../engine/types'
import { FRONT_MIDLINE, getAcupoint } from './acupoints'

/*
 * 3D positions for the 360° view (spec §5.2 stage 4), built from the two flat figures:
 * the front view gives left–right (x) and height, the side view gives front–back depth.
 * Points drawn only in the front view (limbs, back, waist) get a depth from DEPTH.
 * Units are the figures' own (620 tall); y is up, z towards the viewer at 0°.
 */

export interface Vec3 {
  readonly x: number
  readonly y: number
  readonly z: number
}

/** Side figure's front–back midline (its back edge sits near x 115, its front near x 185). */
const SIDE_MIDLINE = 150
/** Figure height centre, so the body turns about its middle. */
const CENTRE_Y = 310

/** Front–back depth of front-view-only points: + in front of the body's mid-plane, − behind. */
export const DEPTH: Readonly<Record<string, number>> = {
  jianggong: 0, // heart region, inside the chest
  daimai: 0, // side of the waist
  shenshu: -30, // lower back
  geshu: -34, // mid back
  jianjing: -4, // top of the shoulder
  jianyu: 6,
  quchi: 0,
  waiguan: -7, // back of the forearm
  zhongchong: 2,
  laogong: 7, // palm faces forward
  neiguan: 7,
  quze: 8,
  tianquan: 10,
  ruzhong: 38, // front of the chest
  daheng: 30,
  huantiao: -14, // side of the buttock
  fengshi: 0,
  yanglingquan: 0,
  xuanzhong: -2,
  shenmai: -4,
  zhiyin: 22, // little toe, foot points forward
  zhaohai: -4,
  sanyinjiao: -3,
  yinlingquan: 0,
  yinbao: -2,
}

export function point3D(id: string): Vec3 {
  const p = getAcupoint(id)
  const face = p.front ?? p.side
  if (!face) throw new Error(`Acupoint ${id} is not on the body figures`)
  const depth = p.side ? p.side.x - SIDE_MIDLINE : DEPTH[id]
  if (depth === undefined) throw new Error(`Acupoint ${id} has no depth for the 3D view`)
  return { x: p.front ? p.front.x - FRONT_MIDLINE : 0, y: CENTRE_Y - face.y, z: depth }
}

/** The left–right mirror image (the other arm or leg). */
export const mirror3D = (v: Vec3): Vec3 => ({ x: -v.x, y: v.y, z: v.z })

export interface Channel3D {
  readonly id: string
  readonly points: readonly Vec3[]
  /** Colour tone, matching the flat view's .channel-lit--{tone}. */
  readonly tone: number
}

/** Every lit channel of a routine in 3D; mirrored steps become a left and a right channel. */
export function channels3D(routine: Routine): Channel3D[] {
  return (routine.backdrop ?? []).flatMap((step, i) => {
    const points = step.points.map(point3D)
    const tone = i % 4
    const isMidline = points.every((p) => p.x === 0)
    return step.mirror && !isMidline
      ? [
          { id: step.id, points, tone },
          { id: `${step.id}~m`, points: points.map(mirror3D), tone },
        ]
      : [{ id: step.id, points, tone }]
  })
}

/** Where the aura breathes from: the first aura step's point. */
export function auraCentre(routine: Routine): Vec3 | null {
  const step = routine.cycle.find((s) => s.aura)
  return step ? point3D(step.points[0]) : null
}
