import type { Acupoint } from './acupoints'

/*
 * Points of the six hand channels (手三陰・手三陽) drawn on the hand figure:
 * the figure's left forearm and hand, palm towards you, fingers up
 * (elbow ≈ y 510, wrist crease y 326, thumb on the right).
 * Yang channels run on the back of the hand and are drawn dashed; their points
 * are placed where they would show through.
 * Points shared with other figures (勞宮, 中衝, 內關 …) get their `hand`
 * position in acupoints-bamai.ts.
 */

/** The six fingertip points the 六脈神劍 are named after (井穴). */
export const FINGERTIP_POINTS: readonly Acupoint[] = [
  {
    id: 'shaoshang',
    name: { zh: '少商', en: 'Shaoshang' },
    code: 'LU11',
    hand: { x: 250, y: 206 },
    key: true,
    location: { zh: '拇指橈側，指甲角旁約 0.1 寸', en: 'Radial side of the thumb, about 0.1 cun from the nail corner' },
    effect: { zh: '寬胸理氣、宣肺利咽', en: 'Opens the chest, eases the throat and breathing' },
  },
  {
    id: 'shangyang',
    name: { zh: '商陽', en: 'Shangyang' },
    code: 'LI1',
    hand: { x: 197, y: 104 },
    key: true,
    location: { zh: '食指橈側，指甲角旁約 0.1 寸', en: 'Radial side of the index finger, by the nail corner' },
    effect: { zh: '清熱瀉火、調節腸胃', en: 'Clears heat, supports digestion' },
  },
  {
    id: 'guanchong',
    name: { zh: '關衝', en: 'Guanchong' },
    code: 'TE1',
    hand: { x: 125, y: 100 },
    key: true,
    location: { zh: '無名指尺側，指甲角旁約 0.1 寸', en: 'Ulnar side of the ring finger, by the nail corner' },
    effect: { zh: '瀉熱開竅、舒緩頭痛與耳鳴', en: 'Clears heat, eases headache and ringing ears' },
  },
  {
    id: 'shaochong',
    name: { zh: '少衝', en: 'Shaochong' },
    code: 'HT9',
    hand: { x: 118, y: 134 },
    key: true,
    location: { zh: '小指橈側，指甲角旁約 0.1 寸', en: 'Radial side of the little finger, by the nail corner' },
    effect: { zh: '寧心安神、清心瀉火', en: 'Calms the heart and mind' },
  },
  {
    id: 'shaoze',
    name: { zh: '少澤', en: 'Shaoze' },
    code: 'SI1',
    hand: { x: 101, y: 136 },
    key: true,
    location: { zh: '小指尺側，指甲角旁約 0.1 寸', en: 'Ulnar side of the little finger, by the nail corner' },
    effect: { zh: '溫通經絡、舒緩頸項僵硬', en: 'Warms the channels, eases a stiff neck' },
  },
]

const p = (id: string, zh: string, en: string, code: string, x: number, y: number): Acupoint => ({
  id,
  name: { zh, en },
  code,
  hand: { x, y },
})

/** Points along the forearm and palm that shape each channel's path. */
export const ARM_CHANNEL_POINTS: readonly Acupoint[] = [
  // 手太陰肺經 (palm side, radial)
  p('chize', '尺澤', 'Chize', 'LU5', 176, 505),
  p('kongzui', '孔最', 'Kongzui', 'LU6', 178, 433),
  p('lieque', '列缺', 'Lieque', 'LU7', 181, 350),
  p('taiyuan', '太淵', 'Taiyuan', 'LU9', 180, 328),
  p('yuji', '魚際', 'Yuji', 'LU10', 206, 270),
  // 手厥陰心包經 (palm side, middle) — 曲澤 / 內關 / 勞宮 / 中衝 live in acupoints-bamai.ts
  p('ximen', '郄門', 'Ximen', 'PC4', 150, 403),
  p('daling', '大陵', 'Daling', 'PC7', 151, 328),
  // 手少陰心經 (palm side, ulnar)
  p('shaohai', '少海', 'Shaohai', 'HT3', 122, 508),
  p('lingdao', '靈道', 'Lingdao', 'HT4', 124, 350),
  p('shenmen', '神門', 'Shenmen', 'HT7', 124, 330),
  p('shaofu', '少府', 'Shaofu', 'HT8', 118, 262),
  // 手陽明大腸經 (back, radial) — 曲池 lives in acupoints-bamai.ts
  p('shousanli', '手三里', 'Shousanli', 'LI10', 186, 478),
  p('yangxi', '陽溪', 'Yangxi', 'LI5', 186, 322),
  p('hegu', '合谷', 'Hegu', 'LI4', 200, 256),
  // 手少陽三焦經 (back, middle) — 外關 lives in acupoints-bamai.ts
  p('tianjing', '天井', 'Tianjing', 'TE10', 140, 522),
  p('zhigou', '支溝', 'Zhigou', 'TE6', 140, 375),
  p('yangchi', '陽池', 'Yangchi', 'TE4', 142, 326),
  p('zhongzhu', '中渚', 'Zhongzhu', 'TE3', 131, 250),
  // 手太陽小腸經 (back, ulnar)
  p('xiaohai', '小海', 'Xiaohai', 'SI8', 110, 512),
  p('zhizheng', '支正', 'Zhizheng', 'SI7', 114, 403),
  p('yanggu', '陽谷', 'Yanggu', 'SI5', 117, 326),
  p('houxi', '後溪', 'Houxi', 'SI3', 106, 240),
]

export const HAND_POINTS: readonly Acupoint[] = [...FINGERTIP_POINTS, ...ARM_CHANNEL_POINTS]
