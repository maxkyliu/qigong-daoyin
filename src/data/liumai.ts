import type { Routine } from '../engine/types'
import type { Bilingual } from './acupoints'

/*
 * 六脈神劍 — the six "swords" of Jin Yong's 天龍八部 are named after the six
 * fingertip points where the hand's three yin and three yang channels end
 * (spec §1.4 and §5.3). The novel's sword qi is fiction; the channels are not.
 */

export interface Sword {
  readonly id: string
  readonly name: Bilingual
  readonly finger: Bilingual
  readonly meridian: Bilingual
  /** The fingertip acupoint the sword is named after. */
  readonly pointId: string
  readonly nerve: Bilingual
  readonly effect: Bilingual
  /** Yang channels run on the back of the hand (drawn dashed). */
  readonly isYang: boolean
  /** Ray and channel colour on the hand figure. */
  readonly color: string
  /** Channel path from the elbow to the fingertip, as acupoint ids. */
  readonly channel: readonly string[]
}

export const SWORDS: readonly Sword[] = [
  {
    id: 'shaoshang',
    name: { zh: '少商劍', en: 'Shaoshang Sword' },
    finger: { zh: '拇指', en: 'Thumb' },
    meridian: { zh: '手太陰肺經', en: 'Lung channel (hand taiyin)' },
    pointId: 'shaoshang',
    nerve: { zh: '肌皮神經與橈神經分支', en: 'Branches of the musculocutaneous and radial nerves' },
    effect: { zh: '寬胸理氣、宣肺平喘、舒緩呼吸道緊張', en: 'Opens the chest, eases breathing and a tight airway' },
    isYang: false,
    color: '#f6c453',
    channel: ['chize', 'kongzui', 'lieque', 'taiyuan', 'yuji', 'shaoshang'],
  },
  {
    id: 'shangyang',
    name: { zh: '商陽劍', en: 'Shangyang Sword' },
    finger: { zh: '食指', en: 'Index finger' },
    meridian: { zh: '手陽明大腸經', en: 'Large intestine channel (hand yangming)' },
    pointId: 'shangyang',
    nerve: { zh: '橈神經淺支', en: 'Superficial branch of the radial nerve' },
    effect: { zh: '清熱瀉火、退熱止痛、調節腸胃運化', en: 'Clears heat, eases pain, supports digestion' },
    isYang: true,
    color: '#ff9f43',
    channel: ['quchi', 'shousanli', 'yangxi', 'hegu', 'shangyang'],
  },
  {
    id: 'zhongchong',
    name: { zh: '中衝劍', en: 'Zhongchong Sword' },
    finger: { zh: '中指', en: 'Middle finger' },
    meridian: { zh: '手厥陰心包經', en: 'Pericardium channel (hand jueyin)' },
    pointId: 'zhongchong',
    nerve: { zh: '正中神經末梢', en: 'Endings of the median nerve' },
    effect: { zh: '開竅蘇厥、清心安神、調節心率與情緒', en: 'Clears the mind, calms the heart, steadies mood' },
    isYang: false,
    color: '#ff5d6c',
    channel: ['quze', 'ximen', 'neiguan', 'daling', 'laogong', 'zhongchong'],
  },
  {
    id: 'guanchong',
    name: { zh: '關衝劍', en: 'Guanchong Sword' },
    finger: { zh: '無名指', en: 'Ring finger' },
    meridian: { zh: '手少陽三焦經', en: 'Triple burner channel (hand shaoyang)' },
    pointId: 'guanchong',
    nerve: { zh: '尺神經手背支', en: 'Dorsal branch of the ulnar nerve' },
    effect: { zh: '瀉熱開竅、舒緩頭痛與耳鳴、通暢三焦', en: 'Clears heat, eases headache and ringing ears' },
    isYang: true,
    color: '#a58cff',
    channel: ['tianjing', 'zhigou', 'waiguan', 'yangchi', 'zhongzhu', 'guanchong'],
  },
  {
    id: 'shaochong',
    name: { zh: '少衝劍', en: 'Shaochong Sword' },
    finger: { zh: '小指內側', en: 'Little finger, inner side' },
    meridian: { zh: '手少陰心經', en: 'Heart channel (hand shaoyin)' },
    pointId: 'shaochong',
    nerve: { zh: '尺神經手掌支', en: 'Palmar branch of the ulnar nerve' },
    effect: { zh: '寧心安神、清心瀉火、改善心悸與失眠', en: 'Calms the heart; helps with palpitations and sleep' },
    isYang: false,
    color: '#ff7eb6',
    channel: ['shaohai', 'lingdao', 'shenmen', 'shaofu', 'shaochong'],
  },
  {
    id: 'shaoze',
    name: { zh: '少澤劍', en: 'Shaoze Sword' },
    finger: { zh: '小指外側', en: 'Little finger, outer side' },
    meridian: { zh: '手太陽小腸經', en: 'Small intestine channel (hand taiyang)' },
    pointId: 'shaoze',
    nerve: { zh: '尺神經手背支', en: 'Dorsal branch of the ulnar nerve' },
    effect: { zh: '溫通經絡、舒緩頸項僵硬', en: 'Warms the channels, eases a stiff neck' },
    isYang: true,
    color: '#5aa8ff',
    channel: ['xiaohai', 'zhizheng', 'yanggu', 'houxi', 'shaoze'],
  },
]

/** Unknown ids fall back to the first sword (少商). */
export const findSword = (id: string | undefined): Sword => SWORDS.find((s) => s.id === id) ?? SWORDS[0]

export const swordRoutineId = (sword: Sword): string => `liumai-${sword.id}`

/**
 * 指尖意念吐納 (§5.3): inhale — lead the breath from the chest down the arm into
 * the fingertip; exhale — relax the fingers and rest the mind on the fingertip.
 */
function fingertipRoutine(sword: Sword): Routine {
  const palm = { phase: 'prepare', points: ['laogong'], color: 'neutral', fixedSecs: 8 } as const
  return {
    id: swordRoutineId(sword),
    titleKey: `lm.${sword.id}.title`,
    view: 'hand',
    prepare: { ...palm, id: 'prepare', captionKey: 'step.lm.prepare' },
    cycle: [
      { id: 'to-tip', phase: 'inhale', points: sword.channel, color: 'yang', captionKey: 'step.lm.inhale' },
      { id: 'relax', phase: 'exhale', points: [sword.pointId], color: 'yin', captionKey: 'step.lm.exhale' },
    ],
    close: { ...palm, id: 'close', phase: 'close', captionKey: 'step.lm.close' },
  }
}

export const LIU_MAI_ROUTINES: readonly Routine[] = SWORDS.map(fingertipRoutine)
