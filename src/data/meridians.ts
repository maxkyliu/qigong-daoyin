import type { Bilingual } from './acupoints'
import { findSword } from './liumai'

/*
 * 十二正經與臟腑 (spec §5, §8.4): the twelve primary channels, each with its organ,
 * its two-hour slot in the 子午流注 day (§5.1) and the 3D map's four quick filters.
 * Hand channels reuse the 六脈神劍 routes and key points (§2).
 */

export type MeridianGroup = 'handYin' | 'handYang' | 'footYang' | 'footYin'

export const MERIDIAN_GROUPS: readonly MeridianGroup[] = ['handYin', 'handYang', 'footYang', 'footYin']

export type OrganId =
  | 'lung'
  | 'largeIntestine'
  | 'stomach'
  | 'spleen'
  | 'heart'
  | 'smallIntestine'
  | 'bladder'
  | 'kidney'
  | 'pericardium'
  | 'tripleBurner'
  | 'gallbladder'
  | 'liver'

export interface Meridian {
  /** WHO channel code. */
  readonly id: 'LU' | 'LI' | 'ST' | 'SP' | 'HT' | 'SI' | 'BL' | 'KI' | 'PC' | 'TE' | 'GB' | 'LR'
  readonly name: Bilingual
  readonly group: MeridianGroup
  readonly organ: OrganId
  readonly organName: Bilingual
  /** 五行 colour family: yin channels deeper, their paired yang channels lighter. */
  readonly color: string
  /** 子午流注 (§5.1): the earthly branch and the clock hour its two-hour slot starts. */
  readonly branch: Bilingual
  readonly startHour: number
  readonly route: Bilingual
  readonly pointIds: readonly string[]
  /** The 六脈神劍 sword drawn on this channel, for hand channels. */
  readonly swordId?: string
  /** 子午流注 advice for this channel's two hours (§5.1): traditional guidance. */
  readonly advice: Bilingual
  /** The point the advice says to press, if any. */
  readonly advicePointId?: string
}

const b = (zh: string, en: string): Bilingual => ({ zh, en })

function hand(
  id: Meridian['id'],
  swordId: string,
  rest: Omit<Meridian, 'id' | 'name' | 'route' | 'pointIds' | 'swordId'>,
): Meridian {
  const s = findSword(swordId)
  return { id, name: s.meridian, route: s.route, pointIds: s.keyPoints, swordId, ...rest }
}

/** In 子午流注 order, from 寅時 (03:00), when the qi starts its daily circuit in the lung. */
export const MERIDIANS: readonly Meridian[] = [
  hand('LU', 'shaoshang', {
    group: 'handYin',
    organ: 'lung',
    organName: b('肺', 'Lungs'),
    color: '#dfe7f5',
    branch: b('寅時', 'Yin hour'),
    startHour: 3,
    advice: b('氣血流注於肺，宜進行深呼吸與清晨吐納。', 'Qi and blood flow to the lungs: a time for deep breathing and early-morning breath practice.'),
  }),
  hand('LI', 'shangyang', {
    group: 'handYang',
    organ: 'largeIntestine',
    organName: b('大腸', 'Large intestine'),
    color: '#a9bedb',
    branch: b('卯時', 'Mao hour'),
    startHour: 5,
    advice: b('氣血流注於大腸，宜排毒與按摩合谷穴。', 'Qi and blood flow to the large intestine: a time to empty the bowels and massage Hegu.'),
    advicePointId: 'hegu',
  }),
  {
    id: 'ST',
    name: b('足陽明胃經', 'Stomach channel (foot yangming)'),
    group: 'footYang',
    organ: 'stomach',
    organName: b('胃', 'Stomach'),
    color: '#f3d27a',
    branch: b('辰時', 'Chen hour'),
    startHour: 7,
    route: b(
      '起於鼻旁，下行經眼下、口角、下頜，沿頸前下行過乳中線、腹部（天樞），經腹股溝沿大腿前外側下行，過膝、脛骨外側（足三里），止於第二趾外側厲兌。',
      'Starts beside the nose, runs down below the eye, past the mouth and jaw, down the front of the neck, through the nipple line and abdomen (Tianshu), the groin and the front-outer thigh, past the knee and outside the shin (Zusanli), ending at Lidui on the second toe.',
    ),
    pointIds: ['ruzhong', 'tianshu', 'zusanli', 'lidui'],
    advice: b('氣血流注於胃，宜進食與按摩足三里穴。', 'Qi and blood flow to the stomach: a time for breakfast and for massaging Zusanli.'),
    advicePointId: 'zusanli',
  },
  {
    id: 'SP',
    name: b('足太陰脾經', 'Spleen channel (foot taiyin)'),
    group: 'footYin',
    organ: 'spleen',
    organName: b('脾', 'Spleen'),
    color: '#e8b84a',
    branch: b('巳時', 'Si hour'),
    startHour: 9,
    route: b(
      '起於大趾內側隱白，沿足內側上行過內踝前，循小腿與大腿內側前緣（三陰交、陰陵泉）上行入腹（大橫），沿胸側上行至腋下。',
      'Starts at Yinbai on the big toe, rises along the inner foot in front of the inner ankle, up the inner front of the calf and thigh (Sanyinjiao, Yinlingquan) into the abdomen (Daheng), and up the side of the chest to below the armpit.',
    ),
    pointIds: ['yinbai', 'sanyinjiao', 'yinlingquan', 'daheng'],
    advice: b('氣血運化水濕，促進全身營養吸收。', 'The spleen transforms fluids and helps the whole body take in nourishment.'),
  },
  hand('HT', 'shaochong', {
    group: 'handYin',
    organ: 'heart',
    organName: b('心', 'Heart'),
    color: '#ff5f6d',
    branch: b('午時', 'Wu hour'),
    startHour: 11,
    advice: b('氣血流注於心，宜短暫小憩以養心神。', 'Qi and blood flow to the heart: a short rest settles the mind.'),
  }),
  hand('SI', 'shaoze', {
    group: 'handYang',
    organ: 'smallIntestine',
    organName: b('小腸', 'Small intestine'),
    color: '#ff9aa2',
    branch: b('未時', 'Wei hour'),
    startHour: 13,
    advice: b('吸收營養精華，分清泌濁。', 'The small intestine takes in the essence of food, separating the clear from the turbid.'),
  }),
  {
    id: 'BL',
    name: b('足太陽膀胱經', 'Bladder channel (foot taiyang)'),
    group: 'footYang',
    organ: 'bladder',
    organName: b('膀胱', 'Bladder'),
    color: '#8fb8ff',
    branch: b('申時', 'Shen hour'),
    startHour: 15,
    route: b(
      '起於目內眥睛明，上額越頭頂，下行項後，沿脊柱兩旁下行（膈俞、腎俞）至腰骶，經臀部與大腿後側至膕窩委中，沿小腿後側、外踝後方，止於小趾外側至陰。',
      'Starts at Jingming by the inner eye, crosses the forehead and crown, runs down the back of the neck and beside the spine (Geshu, Shenshu) to the sacrum, down the buttock and back of the thigh to Weizhong behind the knee, the back of the calf and behind the outer ankle, ending at Zhiyin on the little toe.',
    ),
    pointIds: ['jingming', 'geshu', 'shenshu', 'weizhong', 'zhiyin'],
    advice: b('氣血流注於膀胱與脊柱，宜補充水分與伸展背部。', 'Qi and blood flow to the bladder and spine: a time to drink water and stretch the back.'),
  },
  {
    id: 'KI',
    name: b('足少陰腎經', 'Kidney channel (foot shaoyin)'),
    group: 'footYin',
    organ: 'kidney',
    organName: b('腎', 'Kidneys'),
    color: '#4b8dff',
    branch: b('酉時', 'You hour'),
    startHour: 17,
    route: b(
      '起於足小趾下，斜趨足心湧泉，沿足內側上行經內踝後（太溪），沿下肢內側後緣直上經膝內側（陰谷），貫脊屬腎；其支脈沿腹部近中線上行至胸。',
      'Starts under the little toe, crosses to Yongquan in the sole, rises along the inner foot behind the inner ankle (Taixi), up the back of the inner leg past the inner knee (Yingu), and through the spine to the kidneys; a branch rises beside the midline of the abdomen to the chest.',
    ),
    pointIds: ['yongquan', 'taixi', 'yingu'],
    advice: b('氣血歸腎，宜按壓湧泉穴以滋陰補腎。', 'Qi and blood return to the kidneys: press Yongquan to nourish them.'),
    advicePointId: 'yongquan',
  },
  hand('PC', 'zhongchong', {
    group: 'handYin',
    organ: 'pericardium',
    organName: b('心包', 'Pericardium'),
    color: '#ff8a3d',
    branch: b('戌時', 'Xu hour'),
    startHour: 19,
    advice: b('護衛心主，按壓內關穴能放鬆心情。', 'The pericardium guards the heart: pressing Neiguan helps you unwind.'),
    advicePointId: 'neiguan',
  }),
  hand('TE', 'guanchong', {
    group: 'handYang',
    organ: 'tripleBurner',
    organName: b('三焦', 'Triple burner'),
    color: '#ffb37a',
    branch: b('亥時', 'Hai hour'),
    startHour: 21,
    advice: b('通調百脈，宜準備入睡與全身放鬆。', 'The triple burner regulates all the channels: a time to wind down and relax the whole body for sleep.'),
  }),
  {
    id: 'GB',
    name: b('足少陽膽經', 'Gallbladder channel (foot shaoyang)'),
    group: 'footYang',
    organ: 'gallbladder',
    organName: b('膽', 'Gallbladder'),
    color: '#8be3a9',
    branch: b('子時', 'Zi hour'),
    startHour: 23,
    route: b(
      '起於目外眥，在頭側往返迂迴，經耳後、項後風池，下肩井，沿脅肋與腰側（帶脈）下行，經髖部環跳、大腿與小腿外側（陽陵泉），止於第四趾外側足竅陰。',
      'Starts at the outer corner of the eye, zigzags over the side of the head, behind the ear to Fengchi at the nape, over Jianjing on the shoulder, down the side of the ribs and waist (Daimai), through Huantiao at the hip and down the outer thigh and calf (Yanglingquan), ending at Zuqiaoyin on the fourth toe.',
    ),
    pointIds: ['fengchi', 'jianjing', 'daimai', 'huantiao', 'yanglingquan', 'zuqiaoyin'],
    advice: b('骨髓造血與膽汁排泄，宜進入深度睡眠。', 'Traditionally the time of marrow and bile: be in deep sleep.'),
  },
  {
    id: 'LR',
    name: b('足厥陰肝經', 'Liver channel (foot jueyin)'),
    group: 'footYin',
    organ: 'liver',
    organName: b('肝', 'Liver'),
    color: '#2fcf7f',
    branch: b('丑時', 'Chou hour'),
    startHour: 1,
    route: b(
      '起於大趾外側大敦，沿足背（太衝）上行過內踝前，沿小腿與大腿內側（陰包）上行，環繞陰部入小腹，上行至脅肋，體表止於乳下期門；內行支脈循喉嚨，連目系，出額，與督脈會於巔頂。',
      'Starts at Dadun on the big toe, runs over the top of the foot (Taichong) in front of the inner ankle, up the inner calf and thigh (Yinbao), around the genitals into the lower abdomen and up to the ribs, where its surface course ends at Qimen below the nipple. An inner branch rises through the throat to the eyes and forehead and meets the Du channel at the crown.',
    ),
    pointIds: ['dadun', 'taichong', 'yinbao', 'qimen'],
    advice: b('肝臟解毒與氣血修復，切忌熬夜。', 'Traditionally the time the liver cleanses and restores the blood: don’t stay up.'),
  },
]

export function findMeridian(id: string): Meridian {
  const m = MERIDIANS.find((x) => x.id === id)
  if (!m) throw new Error(`Unknown meridian: ${id}`)
  return m
}

/** The channel `by` two-hour periods later (negative: earlier) in the 子午流注 day. */
export function neighbour(m: Meridian, by: number): Meridian {
  const i = MERIDIANS.findIndex((x) => x.id === m.id)
  return MERIDIANS[(((i + by) % MERIDIANS.length) + MERIDIANS.length) % MERIDIANS.length]
}

/** A channel from a route argument (channel codes travel lowercase, e.g. `#/clock/bl`). */
export const meridianFromArg = (arg: string | undefined): Meridian | undefined =>
  MERIDIANS.find((m) => m.id === arg?.toUpperCase())

/** The route argument for a channel. */
export const meridianArg = (id: string): string => id.toLowerCase()

/** The channel whose 子午流注 slot holds the given clock hour (0–23). */
export function meridianAtHour(hour: number): Meridian {
  const h = ((Math.floor(hour) % 24) + 24) % 24
  const m = MERIDIANS.find((x) => (h - x.startHour + 24) % 24 < 2)
  if (!m) throw new Error(`No meridian for hour ${hour}`)
  return m
}

const pad = (h: number): string => String(h % 24).padStart(2, '0')

/** The channel's two-hour slot, e.g. 03:00–05:00. */
export const slotLabel = (m: Meridian): string => `${pad(m.startHour)}:00–${pad(m.startHour + 2)}:00`
