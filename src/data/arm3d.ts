import { getAcupoint } from './acupoints'
import type { Vec3 } from './body3d'
import { SWORDS } from './liumai'

/*
 * 3D positions for the 六脈 arm view (spec §8.3 "3D 手部模型"), from the flat arm figure:
 * x and height come straight from it; depth puts the hand-yin channels on the front
 * (palm side) of the arm and the hand-yang channels on the back, at roughly the arm's
 * radius for that part of the limb. Chest, back, neck and face points have set depths.
 */

/** The arm figure's midline (x 100) becomes x 0; its height centre y 330 becomes y 0. */
const MIDLINE_X = 100
const CENTRE_Y = 330

/** Depth of points off the arm: + front of the body, − back. */
export const ARM_DEPTH: Readonly<Record<string, number>> = {
  zhongfu: 27, // on the 3D torso's surface (Arm3D TORSO_PROFILE, depth 0.45)
  tianchi: 26,
  jiquan: 2, // armpit
  tianzong: -25, // shoulder blade
  quepen: 20,
  futu: 6,
  tianchuang: 0,
  tianyou: -4,
  yifeng: -6, // behind the ear
  sizhukong: 24,
  quanliao: 26,
  tinggong: 8,
  shuigou: 33,
  yingxiang: 30,
  jianyu: 10, // front of the shoulder
  jianliao: -10, // back of the shoulder
  jianzhen: -14,
}

/** Points on a hand-yang channel run on the back of the arm. */
const YANG_POINTS: ReadonlySet<string> = new Set(SWORDS.filter((s) => s.isYang).flatMap((s) => s.pathway))

/** Rough limb radius at a height of the flat figure: upper arm, forearm, palm, fingers. */
function limbRadius(svgY: number): number {
  if (svgY < 330) return 14
  if (svgY < 470) return 11
  if (svgY < 540) return 6
  return 4
}

export function armPoint3D(id: string): Vec3 {
  const p = getAcupoint(id).arm
  if (!p) throw new Error(`Acupoint ${id} is not on the arm figure`)
  const set = ARM_DEPTH[id]
  const depth = set ?? (YANG_POINTS.has(id) ? -1 : 1) * limbRadius(p.y)
  return { x: p.x - MIDLINE_X, y: CENTRE_Y - p.y, z: depth }
}
