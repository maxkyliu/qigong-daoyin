import type { Point } from '../engine/geometry'
import type { Bilingual } from './acupoints'

/*
 * Main upper-limb nerves on the arm figure (spec §5.3 "神經束連動高亮", §5.4 chart 2
 * "神經網絡開關"): schematic courses for learning, not a dissection map.
 * Same coordinates as the arm figure: palm forward, thumb on the right.
 */

export interface NerveSegment {
  readonly points: readonly Point[]
  /** Runs on the back of the arm or hand (drawn dashed, like the yang channels). */
  readonly isBack?: boolean
}

export interface Nerve {
  readonly id: 'median' | 'ulnar' | 'radial' | 'musculocutaneous' | 'medialCutaneous'
  readonly name: Bilingual
  readonly segments: readonly NerveSegment[]
  /** Where its name is written. */
  readonly labelAt: Point
}

export const NERVES: readonly Nerve[] = [
  {
    id: 'median',
    name: { zh: '正中神經', en: 'Median nerve' },
    segments: [
      { points: [{ x: 197, y: 212 }, { x: 211, y: 278 }, { x: 232, y: 336 }, { x: 250, y: 420 }, { x: 260, y: 472 }, { x: 263, y: 505 }] },
      { points: [{ x: 263, y: 505 }, { x: 290, y: 512 }, { x: 306, y: 546 }] },
      { points: [{ x: 263, y: 505 }, { x: 282, y: 545 }, { x: 287, y: 600 }] },
      { points: [{ x: 263, y: 505 }, { x: 267, y: 560 }, { x: 268, y: 615 }] },
      { points: [{ x: 263, y: 505 }, { x: 256, y: 550 }, { x: 255, y: 600 }] },
    ],
    labelAt: { x: 254, y: 404 },
  },
  {
    id: 'ulnar',
    name: { zh: '尺神經', en: 'Ulnar nerve' },
    segments: [
      { points: [{ x: 194, y: 214 }, { x: 203, y: 282 }, { x: 213, y: 332 }, { x: 230, y: 420 }, { x: 243, y: 472 }, { x: 243, y: 512 }] },
      { points: [{ x: 243, y: 512 }, { x: 239, y: 550 }, { x: 236, y: 586 }] },
      { points: [{ x: 243, y: 512 }, { x: 249, y: 556 }, { x: 250, y: 602 }] },
      // dorsal branch to the back of the hand (關衝, 少澤 side)
      { points: [{ x: 234, y: 438 }, { x: 238, y: 480 }, { x: 241, y: 525 }], isBack: true },
    ],
    labelAt: { x: 222, y: 392 },
  },
  {
    id: 'radial',
    name: { zh: '橈神經', en: 'Radial nerve' },
    segments: [
      // winds behind the upper arm, then the superficial branch runs down the radial forearm
      { points: [{ x: 199, y: 206 }, { x: 216, y: 250 }, { x: 244, y: 300 }, { x: 254, y: 324 }], isBack: true },
      { points: [{ x: 254, y: 324 }, { x: 266, y: 400 }, { x: 277, y: 466 }, { x: 288, y: 514 }, { x: 294, y: 560 }], isBack: true },
    ],
    labelAt: { x: 272, y: 362 },
  },
  {
    id: 'musculocutaneous',
    name: { zh: '肌皮神經', en: 'Musculocutaneous nerve' },
    segments: [
      { points: [{ x: 200, y: 204 }, { x: 222, y: 262 }, { x: 246, y: 326 }] },
      // continues as the lateral cutaneous nerve of the forearm
      { points: [{ x: 246, y: 326 }, { x: 262, y: 400 }, { x: 272, y: 452 }, { x: 282, y: 482 }] },
    ],
    labelAt: { x: 234, y: 268 },
  },
  {
    id: 'medialCutaneous',
    name: { zh: '臂內側皮神經', en: 'Medial cutaneous nerve of the arm' },
    segments: [{ points: [{ x: 192, y: 218 }, { x: 200, y: 270 }, { x: 208, y: 318 }] }],
    labelAt: { x: 192, y: 300 },
  },
]

/** Nerves each sword's channel is linked to (spec §1.4 神經解剖); facial and cervical branches are not drawn. */
export const SWORD_NERVES: Readonly<Record<string, readonly Nerve['id'][]>> = {
  shaoshang: ['musculocutaneous', 'radial'],
  shangyang: ['radial'],
  zhongchong: ['median'],
  guanchong: ['ulnar', 'radial'],
  shaochong: ['ulnar', 'medialCutaneous'],
  shaoze: ['ulnar'],
}
