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
  /** 循行路線 (spec §1.4). */
  readonly route: Bilingual
  readonly nerve: Bilingual
  readonly effect: Bilingual
  /** Yang channels run on the back of the arm (drawn dashed) and flow from the fingertip up to the face. */
  readonly isYang: boolean
  /** Ray and channel colour. */
  readonly color: string
  /** The whole surface route in its flow direction, as acupoint ids (yin: chest → fingertip; yang: fingertip → face). */
  readonly pathway: readonly string[]
  /** 關鍵穴位 (spec §1.4), in route order. */
  readonly keyPoints: readonly string[]
  /** Where the fingertip breathing starts: the chest or shoulder end of the arm. */
  readonly armStart: string
}

export const SWORDS: readonly Sword[] = [
  {
    id: 'shaoshang',
    name: { zh: '少商劍', en: 'Shaoshang Sword' },
    finger: { zh: '拇指', en: 'Thumb' },
    meridian: { zh: '手太陰肺經', en: 'Lung channel (hand taiyin)' },
    pointId: 'shaoshang',
    route: {
      zh: '起於中焦，下絡大腸，還循胃口，上膈屬肺。從肺系橫出胸壁外上方（中府），沿上臂前外側下行，經肘窩（尺澤），沿前臂前外側到寸口（太淵），經大魚際（魚際），止於拇指橈側端（少商）。',
      en: 'Starts in the middle burner, links down to the large intestine, returns past the stomach and rises through the diaphragm to the lungs. Surfaces at the upper outer chest (Zhongfu), runs down the front-outer upper arm through the elbow crease (Chize) and the front-outer forearm to the wrist pulse (Taiyuan), crosses the thenar eminence (Yuji) and ends at the radial side of the thumb (Shaoshang).',
    },
    nerve: { zh: '肌皮神經與橈神經分支', en: 'Branches of the musculocutaneous and radial nerves' },
    effect: {
      zh: '寬胸理氣、宣肺平喘、舒緩呼吸道與上肢麻木',
      en: 'Opens the chest, eases breathing, the airway and numbness in the arm',
    },
    isYang: false,
    color: '#f6c453',
    pathway: ['zhongfu', 'tianfu', 'chize', 'kongzui', 'lieque', 'taiyuan', 'yuji', 'shaoshang'],
    keyPoints: ['zhongfu', 'chize', 'lieque', 'taiyuan', 'yuji', 'shaoshang'],
    armStart: 'zhongfu',
  },
  {
    id: 'shangyang',
    name: { zh: '商陽劍', en: 'Shangyang Sword' },
    finger: { zh: '食指', en: 'Index finger' },
    meridian: { zh: '手陽明大腸經', en: 'Large intestine channel (hand yangming)' },
    pointId: 'shangyang',
    route: {
      zh: '起於食指橈側端（商陽），沿食指橈側緣上行，出合谷兩骨之間，沿前臂背側橈側緣上行至肘外側（曲池），經上臂外側前緣到肩峰前下方（肩髃），沿頸部上行貫頰，入下齒中，環繞口唇，交會於人中，止於對側鼻翼旁（迎香）。',
      en: 'Starts at the radial side of the index finger (Shangyang), runs up its edge and out between the two bones at Hegu, up the radial back of the forearm to the outer elbow (Quchi), along the front-outer upper arm to the front of the shoulder (Jianyu), then up the neck and through the cheek into the lower gums, around the lips, crossing at Renzhong and ending beside the opposite nostril (Yingxiang).',
    },
    nerve: { zh: '橈神經淺支與面神經分支', en: 'Superficial radial nerve and branches of the facial nerve' },
    effect: {
      zh: '清熱瀉火、通絡止痛、調節腸胃運化與頭面五官機能',
      en: 'Clears heat, frees the channels and eases pain, supports digestion and the face and senses',
    },
    isYang: true,
    color: '#ff9f43',
    pathway: ['shangyang', 'hegu', 'yangxi', 'shousanli', 'quchi', 'binao', 'jianyu', 'quepen', 'futu', 'shuigou', 'yingxiang'],
    keyPoints: ['shangyang', 'hegu', 'shousanli', 'quchi', 'jianyu', 'yingxiang'],
    armStart: 'jianyu',
  },
  {
    id: 'zhongchong',
    name: { zh: '中衝劍', en: 'Zhongchong Sword' },
    finger: { zh: '中指', en: 'Middle finger' },
    meridian: { zh: '手厥陰心包經', en: 'Pericardium channel (hand jueyin)' },
    pointId: 'zhongchong',
    route: {
      zh: '起於胸中，出屬心包絡，下膈歷絡三焦。其支線從胸中出脅部（天池），上行至腋下，沿上臂內側正中下行入肘窩（曲澤），沿前臂正中下行於兩筋之間，經掌心（勞宮），止於中指尖端（中衝）。',
      en: 'Starts in the chest at the pericardium and links down through the triple burner. A branch surfaces at the side of the chest (Tianchi), rises to the armpit, runs down the middle of the inner upper arm into the elbow crease (Quze), down the middle of the forearm between the two tendons, through the palm (Laogong) and ends at the tip of the middle finger (Zhongchong).',
    },
    nerve: { zh: '正中神經主幹', en: 'Main trunk of the median nerve' },
    effect: { zh: '開竅蘇厥、清心安神、調節心率與舒緩壓力', en: 'Clears the mind, calms the heart, steadies the heart rate and eases stress' },
    isYang: false,
    color: '#ff5d6c',
    pathway: ['tianchi', 'tianquan', 'quze', 'ximen', 'neiguan', 'daling', 'laogong', 'zhongchong'],
    keyPoints: ['tianchi', 'quze', 'neiguan', 'daling', 'laogong', 'zhongchong'],
    armStart: 'tianchi',
  },
  {
    id: 'guanchong',
    name: { zh: '關衝劍', en: 'Guanchong Sword' },
    finger: { zh: '無名指', en: 'Ring finger' },
    meridian: { zh: '手少陽三焦經', en: 'Triple burner channel (hand shaoyang)' },
    pointId: 'guanchong',
    route: {
      zh: '起於無名指尺側端（關衝），沿無名指尺側上行出手背第四、五掌骨之間（中渚），沿前臂背側正中上行經肘尖（天井），沿上臂外側上肩，入缺盆，布於膻中，散絡心包；其支線從耳後入耳中，出走耳前，止於眉梢凹陷處（絲竹空）。',
      en: 'Starts at the ulnar side of the ring finger (Guanchong), runs up between the 4th and 5th metacarpals on the back of the hand (Zhongzhu), up the middle of the back of the forearm past the elbow tip (Tianjing) and the outer upper arm to the shoulder, into the supraclavicular fossa and the chest. A branch goes behind the ear, into it and out in front, ending at the outer end of the eyebrow (Sizhukong).',
    },
    nerve: { zh: '尺神經手背支與橈神經背側皮神經', en: 'Dorsal branch of the ulnar nerve and dorsal cutaneous branches of the radial nerve' },
    effect: { zh: '瀉熱開竅、舒緩頭痛耳鳴與通暢三焦氣機', en: 'Clears heat, eases headache and ringing ears, frees the triple burner' },
    isYang: true,
    color: '#a58cff',
    pathway: ['guanchong', 'zhongzhu', 'yangchi', 'waiguan', 'zhigou', 'tianjing', 'jianliao', 'tianyou', 'yifeng', 'sizhukong'],
    keyPoints: ['guanchong', 'zhongzhu', 'waiguan', 'tianjing', 'sizhukong'],
    armStart: 'jianliao',
  },
  {
    id: 'shaochong',
    name: { zh: '少衝劍', en: 'Shaochong Sword' },
    finger: { zh: '小指內側', en: 'Little finger, inner side' },
    meridian: { zh: '手少陰心經', en: 'Heart channel (hand shaoyin)' },
    pointId: 'shaochong',
    route: {
      zh: '起於心中，出屬心系，下膈絡小腸。其直行支線從心系上肺，橫出腋下（極泉），沿上臂內側後緣下行至肘內側（少海），沿前臂內側後緣抵掌後銳骨端（神門），入掌內（少府），止於小指橈側端（少衝）。',
      en: 'Starts in the heart and links down to the small intestine. The main branch rises to the lungs and surfaces in the armpit (Jiquan), runs down the back edge of the inner upper arm to the inner elbow (Shaohai), along the inner forearm to the wrist bone (Shenmen), into the palm (Shaofu) and ends at the radial side of the little finger (Shaochong).',
    },
    nerve: { zh: '尺神經手掌支與臂內側皮神經', en: 'Palmar branch of the ulnar nerve and the medial cutaneous nerve of the arm' },
    effect: { zh: '寧心安神、清心瀉火、改善心悸與失眠', en: 'Calms the heart; helps with palpitations and sleep' },
    isYang: false,
    color: '#ff7eb6',
    pathway: ['jiquan', 'qingling', 'shaohai', 'tongli', 'shenmen', 'shaofu', 'shaochong'],
    keyPoints: ['jiquan', 'shaohai', 'tongli', 'shenmen', 'shaofu', 'shaochong'],
    armStart: 'jiquan',
  },
  {
    id: 'shaoze',
    name: { zh: '少澤劍', en: 'Shaoze Sword' },
    finger: { zh: '小指外側', en: 'Little finger, outer side' },
    meridian: { zh: '手太陽小腸經', en: 'Small intestine channel (hand taiyang)' },
    pointId: 'shaoze',
    route: {
      zh: '起於小指尺側端（少澤），沿手背尺側緣上行至腕部（腕骨），出尺骨莖突，沿前臂背側尺側緣直上出肘內側兩骨之間，沿上臂背側後緣上肩，繞肩胛（天宗），交會於大椎，入缺盆絡心；其支線沿頸部上頰，至目外眥，折入耳中（聽宮）。',
      en: 'Starts at the ulnar side of the little finger (Shaoze), runs up the ulnar edge of the hand to the wrist (Wangu), past the ulnar styloid and up the ulnar back of the forearm between the two bones at the inner elbow, up the back of the upper arm to the shoulder, circles the shoulder blade (Tianzong), meets at Dazhui and enters the supraclavicular fossa. A branch climbs the neck and cheek to the outer corner of the eye and turns into the ear (Tinggong).',
    },
    nerve: { zh: '尺神經手背支與頸神經後支', en: 'Dorsal branch of the ulnar nerve and posterior branches of the cervical nerves' },
    effect: { zh: '溫通經絡、解表散寒、舒緩頸項僵硬與肩膀痠痛', en: 'Warms the channels, releases cold, eases a stiff neck and aching shoulders' },
    isYang: true,
    color: '#5aa8ff',
    pathway: ['shaoze', 'houxi', 'wangu', 'yanglao', 'zhizheng', 'xiaohai', 'jianzhen', 'tianzong', 'quepen', 'tianchuang', 'quanliao', 'tinggong'],
    keyPoints: ['shaoze', 'houxi', 'wangu', 'yanglao', 'tianzong', 'tinggong'],
    armStart: 'tianzong',
  },
]

/** Unknown ids fall back to the first sword (少商). */
export const findSword = (id: string | undefined): Sword => SWORDS.find((s) => s.id === id) ?? SWORDS[0]

export const swordRoutineId = (sword: Sword): string => `liumai-${sword.id}`

/** Route drawn from the fingertip back up (the page's trace, §5.3 "自指尖逆流沿手臂向上"). */
export const fromFingertip = (sword: Sword): readonly string[] =>
  sword.isYang ? sword.pathway : [...sword.pathway].reverse()

/** The arm part of the route, from the chest or shoulder down to the fingertip. */
export function armPath(sword: Sword): readonly string[] {
  const tipFirst = fromFingertip(sword)
  return tipFirst.slice(0, tipFirst.indexOf(sword.armStart) + 1).reverse()
}

/**
 * 指尖意念吐納 (§5.3): inhale — lead the breath from the chest down the arm into
 * the fingertip; exhale — relax the fingers and rest the mind on the fingertip.
 * The channel's whole route stays softly lit behind.
 */
function fingertipRoutine(sword: Sword): Routine {
  const palm = { phase: 'prepare', points: ['laogong'], color: 'neutral', fixedSecs: 8 } as const
  return {
    id: swordRoutineId(sword),
    titleKey: `lm.${sword.id}.title`,
    view: 'arm',
    labels: [...new Set([...sword.keyPoints, 'laogong'])],
    backdrop: [{ id: 'route', phase: 'inhale', points: sword.pathway, color: 'neutral', captionKey: 'step.lm.inhale' }],
    prepare: { ...palm, id: 'prepare', captionKey: 'step.lm.prepare' },
    cycle: [
      { id: 'to-tip', phase: 'inhale', points: armPath(sword), color: 'yang', captionKey: 'step.lm.inhale' },
      { id: 'relax', phase: 'exhale', points: [sword.pointId], color: 'yin', captionKey: 'step.lm.exhale' },
    ],
    close: { ...palm, id: 'close', phase: 'close', captionKey: 'step.lm.close' },
  }
}

export const LIU_MAI_ROUTINES: readonly Routine[] = SWORDS.map(fingertipRoutine)
