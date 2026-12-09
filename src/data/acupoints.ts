import type { Point } from '../engine/geometry'
import type { BodyView } from '../engine/types'
import { EIGHT_MERIDIAN_POINTS } from './acupoints-bamai'
import { ARM_POINTS } from './acupoints-arm'
import { ATLAS_ONLY_POINTS } from './acupoints-atlas'

export interface Bilingual {
  readonly zh: string
  readonly en: string
}

export interface Acupoint {
  readonly id: string
  readonly name: Bilingual
  /** WHO standard code where one exists; gates (關) and 丹田 are regions, not points. */
  readonly code?: string
  /** Position in the side-view figure (viewBox 0 0 300 620, facing right). */
  readonly side?: Point
  /** Position in the front-view figure (same box, midline x = 150; the figure's left side, drawn on the right). */
  readonly front?: Point
  /** Position in the arm figure (六脈神劍: head, left chest and arm, palm forward). */
  readonly arm?: Point
  /** Shows an info card when the flow reaches it. */
  readonly key?: boolean
  readonly location?: Bilingual
  readonly effect?: Bilingual
  /** What to notice when the flow arrives (spec §8.2 UI prompts). */
  readonly cue?: Bilingual
}

const list: readonly Acupoint[] = [
  {
    id: 'dantian',
    name: { zh: '下丹田', en: 'Lower Dantian' },
    side: { x: 156, y: 305 },
    front: { x: 150, y: 306 },
    key: true,
    location: { zh: '臍下小腹內，約關元、氣海之深處', en: 'Inside the lower abdomen, deep to Guanyuan / Qihai' },
    effect: { zh: '儲存元氣、聚氣築基', en: 'Stores original qi; the foundation of practice' },
  },
  {
    id: 'huiyin',
    name: { zh: '會陰', en: 'Huiyin' },
    code: 'CV1',
    side: { x: 146, y: 368 },
    front: { x: 150, y: 372 },
    key: true,
    location: { zh: '前後二陰之間', en: 'Perineum, between the anus and genitals' },
    effect: { zh: '任督衝三脈起點；吸氣時輕提肛', en: 'Starting point of Ren, Du and Chong; lightly lift on inhale' },
  },
  {
    id: 'weilu',
    name: { zh: '尾閭關（長強）', en: 'Weilü Gate (Changqiang)' },
    code: 'GV1',
    side: { x: 118, y: 342 },
    key: true,
    location: { zh: '尾骨端下方', en: 'Below the tip of the coccyx' },
    effect: { zh: '三關之一，督脈氣機起升之處', en: 'First of the Three Gates, where qi begins to rise' },
  },
  {
    id: 'mingmen',
    name: { zh: '命門', en: 'Mingmen' },
    code: 'GV4',
    side: { x: 129, y: 290 },
    key: true,
    location: { zh: '第二腰椎棘突下，與肚臍相對', en: 'Below the L2 spinous process, opposite the navel' },
    effect: { zh: '溫補腎陽、強健腰脊', en: 'Warms kidney yang, strengthens the lower back' },
  },
  {
    id: 'jiaji',
    name: { zh: '夾脊關', en: 'Jiaji Gate' },
    side: { x: 114, y: 215 },
    key: true,
    location: { zh: '背部脊柱中段，約與心相對', en: 'Middle of the spine, roughly opposite the heart' },
    effect: { zh: '三關之二，氣過此關須放鬆肩背', en: 'Second gate; relax the shoulders and back here' },
  },
  {
    id: 'dazhui',
    name: { zh: '大椎', en: 'Dazhui' },
    code: 'GV14',
    side: { x: 121, y: 152 },
    location: { zh: '第七頸椎棘突下', en: 'Below the C7 spinous process' },
  },
  {
    id: 'fengfu',
    name: { zh: '風府', en: 'Fengfu' },
    code: 'GV16',
    side: { x: 127, y: 117 },
    location: { zh: '後髮際正中直上一寸', en: '1 cun above the posterior hairline, midline' },
  },
  {
    id: 'yuzhen',
    name: { zh: '玉枕關', en: 'Yuzhen Gate' },
    side: { x: 119, y: 95 },
    key: true,
    location: { zh: '後腦枕骨處', en: 'At the occipital bone, back of the head' },
    effect: { zh: '三關之三，氣上行入腦之關口', en: 'Third gate, where qi enters the head' },
  },
  {
    id: 'baihui',
    name: { zh: '百會', en: 'Baihui' },
    code: 'GV20',
    side: { x: 146, y: 40 },
    front: { x: 150, y: 32 },
    key: true,
    location: { zh: '頭頂正中央（兩耳尖連線中點）', en: 'Crown of the head, midpoint of the line joining the ear apexes' },
    effect: { zh: '升舉陽氣、鎮靜安神、開竅醒腦', en: 'Raises yang qi, calms the spirit, clears the mind' },
  },
  {
    id: 'yintang',
    name: { zh: '印堂', en: 'Yintang' },
    code: 'GV24+',
    side: { x: 187, y: 64 },
    location: { zh: '兩眉頭連線中點', en: 'Midpoint between the eyebrows' },
  },
  {
    id: 'shuigou',
    name: { zh: '人中（水溝）', en: 'Renzhong (Shuigou)' },
    code: 'GV26',
    side: { x: 188, y: 91 },
    arm: { x: 100, y: 90 },
    location: { zh: '人中溝上三分之一處', en: 'Upper third of the philtrum' },
  },
  {
    id: 'chengjiang',
    name: { zh: '承漿', en: 'Chengjiang' },
    code: 'CV24',
    side: { x: 184, y: 107 },
    location: { zh: '頦唇溝正中凹陷處', en: 'Centre of the groove below the lower lip' },
  },
  {
    id: 'lianquan',
    name: { zh: '廉泉', en: 'Lianquan' },
    code: 'CV23',
    side: { x: 170, y: 127 },
    location: { zh: '喉結上方，舌骨上緣凹陷處', en: 'Above the Adam’s apple, at the upper border of the hyoid' },
  },
  {
    id: 'tiantu',
    name: { zh: '天突', en: 'Tiantu' },
    code: 'CV22',
    side: { x: 170, y: 150 },
    front: { x: 150, y: 138 },
    location: { zh: '胸骨上窩正中', en: 'Centre of the suprasternal notch' },
  },
  {
    id: 'danzhong',
    name: { zh: '膻中', en: 'Danzhong' },
    code: 'CV17',
    side: { x: 179, y: 195 },
    front: { x: 150, y: 196 },
    key: true,
    location: { zh: '胸前正中線，兩乳頭連線中點', en: 'Midline of the chest, between the nipples' },
    effect: { zh: '寬胸理氣、調節心肺氣機', en: 'Opens the chest, regulates the qi of heart and lungs' },
  },
  {
    id: 'zhongwan',
    name: { zh: '中脘', en: 'Zhongwan' },
    code: 'CV12',
    side: { x: 177, y: 245 },
    location: { zh: '肚臍上四寸', en: '4 cun above the navel' },
  },
  {
    id: 'shenque',
    name: { zh: '神闕', en: 'Shenque' },
    code: 'CV8',
    side: { x: 180, y: 284 },
    front: { x: 150, y: 284 },
    key: true,
    location: { zh: '肚臍正中', en: 'Centre of the navel' },
    effect: { zh: '溫通脾陽、運化水濕', en: 'Warms the spleen, helps transform fluids' },
  },
  {
    id: 'qihai',
    name: { zh: '氣海', en: 'Qihai' },
    code: 'CV6',
    side: { x: 180, y: 298 },
    location: { zh: '肚臍直下一寸半', en: '1.5 cun below the navel' },
  },
  {
    id: 'guanyuan',
    name: { zh: '關元', en: 'Guanyuan' },
    code: 'CV4',
    side: { x: 179, y: 313 },
    key: true,
    location: { zh: '肚臍直下三寸', en: '3 cun below the navel' },
    effect: { zh: '培元固本、補腎壯陽', en: 'Strengthens the root, tonifies the kidneys' },
  },
  {
    id: 'yongquan',
    name: { zh: '湧泉', en: 'Yongquan' },
    code: 'KI1',
    side: { x: 182, y: 598 },
    front: { x: 178, y: 600 },
    key: true,
    location: { zh: '足底前三分之一凹陷處', en: 'Depression on the sole, front third' },
    effect: { zh: '滋陰降火、引火歸元', en: 'Nourishes yin, draws excess heat down' },
    cue: { zh: '引火歸元、接地安神：感受腳底與地面相接', en: 'Draw the fire down, ground the spirit: feel the soles meet the ground' },
  },
  ...EIGHT_MERIDIAN_POINTS,
  ...ARM_POINTS,
  ...ATLAS_ONLY_POINTS,
]

export const ACUPOINTS: ReadonlyMap<string, Acupoint> = new Map(list.map((p) => [p.id, p]))

export function getAcupoint(id: string): Acupoint {
  const p = ACUPOINTS.get(id)
  if (!p) throw new Error(`Unknown acupoint: ${id}`)
  return p
}

/** Where a point sits in the given figure; throws when the point is not drawn there. */
export function pointIn(id: string, view: BodyView): Point {
  const p = getAcupoint(id)[view]
  if (!p) throw new Error(`Acupoint ${id} has no ${view}-view position`)
  return p
}

/** The front figure's midline; mirrored (bilateral) paths reflect across it. */
export const FRONT_MIDLINE = 150

export const mirrorPoint = (p: Point): Point => ({ x: 2 * FRONT_MIDLINE - p.x, y: p.y })

/** Palate point used for the 搭鵲橋 (tongue-to-palate bridge) marker. */
export const PALATE: Point = { x: 178, y: 96 }
