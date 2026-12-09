import type { Bilingual } from './acupoints'
import { breathMoment, runSeconds, type BreathMoment, type HalfBreath } from '../lib/breathRun'
import type { Meridian } from './meridians'

/*
 * 臟腑氣血意念導引卡片 (spec §8.4): one gentle breathing card per channel. The guide names
 * the card but gives no script, so these follow the app's own rule from 小周天 (§3.2):
 * the breath that rises carries qi up, the breath that falls carries it down. Hand yin
 * and foot yang channels run downward or outward, so the exhale travels; hand yang and
 * foot yin run upward, so the inhale travels. No breath holds: these are for anyone.
 */

export type TravelBreath = HalfBreath

export interface BreathCard {
  /** Which breath carries the mind along the channel in its direction of flow. */
  readonly travel: TravelBreath
  /** Where the mind starts and finishes on the travelling breath. */
  readonly fromPointId: string
  readonly toPointId: string
  readonly inhale: Bilingual
  readonly exhale: Bilingual
}

const b = (zh: string, en: string): Bilingual => ({ zh, en })

export const BREATH_CARDS: Readonly<Record<Meridian['id'], BreathCard>> = {
  LU: {
    travel: 'exhale',
    fromPointId: 'zhongfu',
    toPointId: 'shaoshang',
    inhale: b('胸廓緩緩張開，意念停在胸前中府，感覺肺部充盈。', 'The chest opens slowly; rest the mind at Zhongfu below the collarbone and feel the lungs fill.'),
    exhale: b('意念沿手臂內側前緣下行，經尺澤、太淵，送到拇指少商。', 'The mind travels down the front of the inner arm, past Chize and Taiyuan, to Shaoshang at the thumb.'),
  },
  LI: {
    travel: 'inhale',
    fromPointId: 'shangyang',
    toPointId: 'yingxiang',
    inhale: b('意念從食指商陽出發，經合谷、曲池沿手臂外側上行，到鼻旁迎香。', 'From Shangyang at the index finger, the mind climbs past Hegu and Quchi along the outer arm to Yingxiang beside the nose.'),
    exhale: b('肩臂放鬆，意念沉入下腹，感覺腹部柔軟。', 'Let the shoulders and arms go; the mind sinks into the lower belly and the belly softens.'),
  },
  ST: {
    travel: 'exhale',
    fromPointId: 'ruzhong',
    toPointId: 'lidui',
    inhale: b('腹部自然鼓起，意念輕放在胃脘，感覺溫暖。', 'The belly rises by itself; rest the mind lightly on the stomach and feel warmth there.'),
    exhale: b('意念從胸前經天樞沿大腿前側下行，過足三里到第二趾厲兌。', 'The mind runs down the front of the body past Tianshu, down the front of the thigh, past Zusanli, to Lidui at the second toe.'),
  },
  SP: {
    travel: 'inhale',
    fromPointId: 'yinbai',
    toPointId: 'daheng',
    inhale: b('意念從大腳趾隱白出發，經三陰交、陰陵泉沿小腿內側上行到腹側大橫。', 'From Yinbai at the big toe, the mind rises past Sanyinjiao and Yinlingquan up the inner leg to Daheng at the side of the belly.'),
    exhale: b('意念停在腹中，想像養分被慢慢運化到全身。', 'The mind rests in the belly; picture nourishment spreading slowly through the whole body.'),
  },
  HT: {
    travel: 'exhale',
    fromPointId: 'jiquan',
    toPointId: 'shaochong',
    inhale: b('意念輕守胸口，心跳平穩，呼吸放慢。', 'Keep the mind softly at the centre of the chest; the heartbeat steadies and the breath slows.'),
    exhale: b('意念從腋下極泉沿手臂內側後緣下行，經神門到小指少衝。', 'From Jiquan in the armpit the mind travels down the back edge of the inner arm, past Shenmen, to Shaochong at the little finger.'),
  },
  SI: {
    travel: 'inhale',
    fromPointId: 'shaoze',
    toPointId: 'tinggong',
    inhale: b('意念從小指少澤出發，經後溪、養老沿手臂外側後緣上肩，到耳前聽宮。', 'From Shaoze at the little finger, the mind rises past Houxi and Yanglao along the back of the outer arm, over the shoulder blade, to Tinggong in front of the ear.'),
    exhale: b('肩胛鬆開，意念回到下腹，清者上升、濁者下降。', 'The shoulder blades loosen; the mind returns to the lower belly, the clear rising and the cloudy settling.'),
  },
  BL: {
    travel: 'exhale',
    fromPointId: 'jingming',
    toPointId: 'zhiyin',
    inhale: b('意念停在眼角睛明，雙眼放鬆，脊背微微伸長。', 'Rest the mind at Jingming in the inner corner of the eye; the eyes relax and the back lengthens a little.'),
    exhale: b('意念越過頭頂沿脊柱兩側下行，經腎俞、委中，到小趾至陰。', 'The mind passes over the head and down both sides of the spine, past Shenshu and Weizhong, to Zhiyin at the little toe.'),
  },
  KI: {
    travel: 'inhale',
    fromPointId: 'yongquan',
    toPointId: 'yingu',
    inhale: b('意念從腳心湧泉出發，繞過內踝太溪，沿腿內側上行到膝內陰谷，再入腰腹。', 'From Yongquan in the sole, the mind circles Taixi at the inner ankle and climbs the inner leg to Yingu at the knee, then into the lower back.'),
    exhale: b('意念沉回腳心，雙腳穩穩踩地。', 'The mind sinks back to the soles; both feet rest firmly on the ground.'),
  },
  PC: {
    travel: 'exhale',
    fromPointId: 'tianchi',
    toPointId: 'zhongchong',
    inhale: b('意念輕守兩乳之間，心情平靜。', 'Keep the mind softly between the breasts and let the mood settle.'),
    exhale: b('意念從乳旁天池沿手臂內側正中下行，過內關、勞宮到中指中衝。', 'From Tianchi beside the nipple the mind runs down the middle of the inner arm, past Neiguan and Laogong, to Zhongchong at the middle finger.'),
  },
  TE: {
    travel: 'inhale',
    fromPointId: 'guanchong',
    toPointId: 'sizhukong',
    inhale: b('意念從無名指關衝出發，經外關沿手臂外側正中上肩，繞耳到眉梢絲竹空。', 'From Guanchong at the ring finger, the mind rises past Waiguan along the middle of the outer arm, over the shoulder and round the ear to Sizhukong at the end of the eyebrow.'),
    exhale: b('上中下三焦依序放鬆：胸、上腹、下腹。', 'Relax the three burners in turn: chest, upper belly, lower belly.'),
  },
  GB: {
    travel: 'exhale',
    fromPointId: 'fengchi',
    toPointId: 'zuqiaoyin',
    inhale: b('意念停在頸後風池，頭頸放鬆。', 'Rest the mind at Fengchi at the back of the neck; let the head and neck relax.'),
    exhale: b('意念沿身側下行，經肩井、環跳、陽陵泉，到第四趾足竅陰。', 'The mind runs down the side of the body, past Jianjing, Huantiao and Yanglingquan, to Zuqiaoyin at the fourth toe.'),
  },
  LR: {
    travel: 'inhale',
    fromPointId: 'dadun',
    toPointId: 'qimen',
    inhale: b('意念從大腳趾大敦出發，經太衝沿腿內側上行，到肋下期門。', 'From Dadun at the big toe, the mind rises past Taichong up the inner leg to Qimen below the ribs.'),
    exhale: b('兩脅鬆開，把緊繃與煩躁慢慢呼出。', 'The sides of the ribs loosen; breathe out tension and irritation slowly.'),
  },
}

/** Breaths in one guided card session. */
export const CARD_BREATHS = 6

/** Seconds per breath: a little slower out than in, no hold. */
export const CARD_RATIO = { inhale: 4, exhale: 6 } as const

/** History id for a card session, e.g. `mer-lu`. */
export const cardRoutineId = (id: string): string => `mer-${id.toLowerCase()}`
export const isCardRoutineId = (id: string | undefined): boolean => /^mer-[a-z]{2}$/.test(id ?? '')

export type CardMoment = BreathMoment

export const CARD_TOTAL = runSeconds(CARD_RATIO, CARD_BREATHS)

/** Where a card session stands `t` seconds in. */
export const cardMoment = (t: number): CardMoment => breathMoment(t, CARD_RATIO, CARD_BREATHS)

/** Spacing of the guided trail's particles, in channel lengths. */
export const TRAIL_GAP = 0.018

/** A guided breath: which breath carries the flow, and where in the breath we are. */
export interface GuidedBreath {
  readonly travel: TravelBreath
  readonly phase: TravelBreath
  /**
   * 表裡 loop: the channel the light rides on this breath. When set, the light travels on
   * every breath (the card's channel on one, its partner on the other), like 小周天.
   */
  readonly channelId?: Meridian['id']
  /** 0..1 through the current half-breath. */
  readonly progress: number
  /** Sound waves from the organ on the out-breath (峨眉六字訣), 0..1 strength. */
  readonly ripple?: number
}

/** Ripple shells sent out from the organ on each sounding breath. */
export const RIPPLE_SHELLS = 2

/** Shell i's spread (0 at the organ, 1 at its widest) partway through the out-breath. */
export const rippleSpread = (progress: number, i: number): number => (progress * 2 + i / RIPPLE_SHELLS) % 1


const easeInOutSine = (x: number): number => 0.5 - Math.cos(Math.PI * x) / 2

/** How far along its channel the light's head is, 0..1, `progress` through a travelling breath. */
export const trailHead = (progress: number): number => easeInOutSine(progress)

/** Where trail particle k sits: travelling with the breath, or gathered at the far end on the other breath. */
export function trailPosition(b: GuidedBreath, k: number): number {
  const isTravelling = b.channelId !== undefined || b.phase === b.travel
  const head = isTravelling ? trailHead(b.progress) : 1
  return Math.max(0, head - k * TRAIL_GAP)
}

/**
 * 表裡 partners. Each pair has one channel that runs up and one that runs down, so one
 * breath carries the light along each: the twelve-channel version of 小周天's 督 up, 任 down.
 */
export const PARTNER: Readonly<Record<Meridian['id'], Meridian['id']>> = {
  LU: 'LI',
  LI: 'LU',
  ST: 'SP',
  SP: 'ST',
  HT: 'SI',
  SI: 'HT',
  BL: 'KI',
  KI: 'BL',
  PC: 'TE',
  TE: 'PC',
  GB: 'LR',
  LR: 'GB',
}

/** The channel the light rides on `phase` in the card for `id`: the card's own, or its partner. */
export const loopChannel = (id: Meridian['id'], phase: TravelBreath): Meridian['id'] =>
  BREATH_CARDS[id].travel === phase ? id : PARTNER[id]

/**
 * Where each key point sits along its channel's 3D path (0 start … 1 end), in the order of
 * the channel's `pointIds`. Placed by the path's landmarks (shoulder, elbow, wrist, knee,
 * ankle); close enough to light each point as the trail passes, not an anatomical atlas.
 */
export const POINT_ALONG: Readonly<Record<Meridian['id'], readonly number[]>> = {
  LU: [0, 0.64, 0.82, 0.87, 0.93, 1],
  LI: [0, 0.09, 0.34, 0.4, 0.65, 1],
  ST: [0.21, 0.42, 0.76, 1],
  SP: [0, 0.14, 0.32, 0.75],
  HT: [0, 0.52, 0.76, 0.8, 0.9, 1],
  SI: [0, 0.07, 0.12, 0.15, 0.65, 1],
  BL: [0, 0.38, 0.5, 0.72, 1],
  KI: [0, 0.08, 0.4],
  PC: [0, 0.47, 0.7, 0.77, 0.89, 1],
  TE: [0, 0.08, 0.22, 0.41, 1],
  GB: [0.14, 0.26, 0.49, 0.6, 0.73, 1],
  LR: [0, 0.07, 0.6, 1],
}

/** The last key point the light has reached on channel `id` with its head at `head`, or −1 before the first. */
export function pointReached(id: Meridian['id'], head: number): number {
  return POINT_ALONG[id].reduce((last, u, i) => (u <= head + 1e-9 ? i : last), -1)
}
