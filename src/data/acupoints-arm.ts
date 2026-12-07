import type { Acupoint, Bilingual } from './acupoints'

/*
 * Points of the six hand channels (手三陰・手三陽, spec §1.4) on the arm figure:
 * the left half of the upper body seen from the front: head, chest, shoulder and
 * the whole arm hanging with the palm forward (thumb on the right, fingers down).
 * Yang channels run on the back of the arm and are drawn dashed; their points are
 * placed where they would show through. Points shared with other figures
 * (勞宮, 中衝, 內關, 外關, 曲池, 曲澤, 天泉, 肩髃, 水溝) get their `arm` position
 * where they are defined.
 */

const b = (zh: string, en: string): Bilingual => ({ zh, en })

interface PointSpec {
  readonly id: string
  readonly name: Bilingual
  readonly code: string
  readonly x: number
  readonly y: number
  readonly location?: Bilingual
  readonly effect?: Bilingual
}

const point = ({ x, y, location, effect, ...rest }: PointSpec): Acupoint => ({
  ...rest,
  arm: { x, y },
  ...(location ? { location } : {}),
  ...(effect ? { effect } : {}),
})

/** The six fingertip points the 六脈神劍 are named after (井穴). */
export const FINGERTIP_POINTS: readonly Acupoint[] = [
  point({
    id: 'shaoshang',
    name: b('少商', 'Shaoshang'),
    code: 'LU11',
    x: 313,
    y: 552,
    location: b('拇指橈側，指甲角旁約 0.1 寸', 'Radial side of the thumb, about 0.1 cun from the nail corner'),
    effect: b('井穴。寬胸利咽、醒腦開竅', 'Jing-well point. Opens the chest, eases the throat, clears the mind'),
  }),
  point({
    id: 'shangyang',
    name: b('商陽', 'Shangyang'),
    code: 'LI1',
    x: 291,
    y: 605,
    location: b('食指橈側，指甲角旁約 0.1 寸', 'Radial side of the index finger, by the nail corner'),
    effect: b('井穴。清熱瀉火、調節腸胃', 'Jing-well point. Clears heat, supports digestion'),
  }),
  point({
    id: 'guanchong',
    name: b('關衝', 'Guanchong'),
    code: 'TE1',
    x: 248,
    y: 607,
    location: b('無名指尺側，指甲角旁約 0.1 寸', 'Ulnar side of the ring finger, by the nail corner'),
    effect: b('井穴。瀉熱開竅、舒緩頭痛與耳鳴', 'Jing-well point. Clears heat, eases headache and ringing ears'),
  }),
  point({
    id: 'shaochong',
    name: b('少衝', 'Shaochong'),
    code: 'HT9',
    x: 243,
    y: 587,
    location: b('小指橈側，指甲角旁約 0.1 寸', 'Radial side of the little finger, by the nail corner'),
    effect: b('井穴。寧心安神、清心瀉火', 'Jing-well point. Calms the heart and mind'),
  }),
  point({
    id: 'shaoze',
    name: b('少澤', 'Shaoze'),
    code: 'SI1',
    x: 232,
    y: 587,
    location: b('小指尺側，指甲角旁約 0.1 寸', 'Ulnar side of the little finger, by the nail corner'),
    effect: b('井穴。溫通經絡、舒緩頸項僵硬', 'Jing-well point. Warms the channels, eases a stiff neck'),
  }),
]

/** Key points along the six channels (spec §1.4 關鍵穴位). */
const KEY_POINTS: readonly Acupoint[] = [
  // 手太陰肺經
  point({
    id: 'zhongfu',
    name: b('中府', 'Zhongfu'),
    code: 'LU1',
    x: 174,
    y: 178,
    location: b('胸前壁外上方，鎖骨下窩外側，平第一肋間隙', 'Upper outer chest, below the outer clavicle, level with the 1st intercostal space'),
    effect: b('肺經起點。宣肺理氣、止咳平喘', 'Where the lung channel surfaces. Frees the lungs, eases cough and breathing'),
  }),
  point({
    id: 'chize',
    name: b('尺澤', 'Chize'),
    code: 'LU5',
    x: 246,
    y: 332,
    location: b('肘橫紋上，肱二頭肌腱橈側凹陷處', 'On the elbow crease, radial to the biceps tendon'),
    effect: b('清肺熱、舒筋（肘臂痠痛）', 'Clears lung heat, eases elbow and arm pain'),
  }),
  point({
    id: 'lieque',
    name: b('列缺', 'Lieque'),
    code: 'LU7',
    x: 271,
    y: 448,
    location: b('前臂橈側，腕橫紋上 1.5 寸', 'Radial forearm, 1.5 cun above the wrist crease'),
    effect: b('八脈交會穴（通任脈）。宣肺疏風，「頭項尋列缺」', 'Confluent point of the Ren vessel. Frees the lungs; "for head and neck, seek Lieque"'),
  }),
  point({
    id: 'taiyuan',
    name: b('太淵', 'Taiyuan'),
    code: 'LU9',
    x: 272,
    y: 468,
    location: b('腕掌側橫紋橈側，橈動脈搏動處（寸口）', 'Radial end of the wrist crease, over the radial pulse'),
    effect: b('肺經原穴。補肺益氣、通調血脈', 'Source point of the lung channel. Strengthens lung qi and the pulse'),
  }),
  point({
    id: 'yuji',
    name: b('魚際', 'Yuji'),
    code: 'LU10',
    x: 289,
    y: 500,
    location: b('第一掌骨中點橈側，赤白肉際（大魚際）', 'Midpoint of the 1st metacarpal on the thenar eminence'),
    effect: b('清肺熱、利咽', 'Clears lung heat, soothes the throat'),
  }),
  // 手陽明大腸經
  point({
    id: 'hegu',
    name: b('合谷', 'Hegu'),
    code: 'LI4',
    x: 284,
    y: 521,
    location: b('手背第一、二掌骨間，約第二掌骨橈側中點', 'Back of the hand between the 1st and 2nd metacarpals'),
    effect: b('止痛大穴、疏風解表，「面口合谷收」', 'Major point for pain; "for face and mouth, use Hegu"'),
  }),
  point({
    id: 'shousanli',
    name: b('手三里', 'Shousanli'),
    code: 'LI10',
    x: 259,
    y: 370,
    location: b('前臂背面橈側，曲池下 2 寸', 'Radial back of the forearm, 2 cun below Quchi'),
    effect: b('通經活絡、和胃，舒緩手臂痠痛', 'Frees the channel, settles the stomach, eases arm ache'),
  }),
  point({
    id: 'yingxiang',
    name: b('迎香', 'Yingxiang'),
    code: 'LI20',
    x: 90,
    y: 82,
    location: b('鼻翼外緣中點旁，鼻唇溝中（交會人中後到對側）', 'Beside the nostril in the nasolabial groove (on the opposite side, after crossing at Renzhong)'),
    effect: b('大腸經終點。通鼻竅', 'End of the large intestine channel. Opens the nose'),
  }),
  // 手厥陰心包經
  point({
    id: 'tianchi',
    name: b('天池', 'Tianchi'),
    code: 'PC1',
    x: 170,
    y: 236,
    location: b('第四肋間隙，乳頭外 1 寸', '4th intercostal space, 1 cun lateral to the nipple'),
    effect: b('心包經起點。寬胸理氣', 'Where the pericardium channel surfaces. Opens the chest'),
  }),
  point({
    id: 'daling',
    name: b('大陵', 'Daling'),
    code: 'PC7',
    x: 261,
    y: 470,
    location: b('腕掌橫紋中點，兩筋之間', 'Middle of the wrist crease, between the two tendons'),
    effect: b('心包經原穴。寧心安神', 'Source point of the pericardium channel. Calms the mind'),
  }),
  // 手少陽三焦經
  point({
    id: 'zhongzhu',
    name: b('中渚', 'Zhongzhu'),
    code: 'TE3',
    x: 254,
    y: 522,
    location: b('手背第四、五掌骨間，掌指關節後凹陷', 'Back of the hand between the 4th and 5th metacarpals'),
    effect: b('清熱、聰耳', 'Clears heat, helps the ears'),
  }),
  point({
    id: 'tianjing',
    name: b('天井', 'Tianjing'),
    code: 'TE10',
    x: 227,
    y: 318,
    location: b('屈肘時，肘尖上 1 寸凹陷處', '1 cun above the tip of the elbow, with the elbow bent'),
    effect: b('疏通經絡、清熱', 'Frees the channel, clears heat'),
  }),
  point({
    id: 'sizhukong',
    name: b('絲竹空', 'Sizhukong'),
    code: 'TE23',
    x: 121,
    y: 56,
    location: b('眉梢凹陷處', 'Hollow at the outer end of the eyebrow'),
    effect: b('三焦經終點。清頭明目', 'End of the triple burner channel. Clears the head and eyes'),
  }),
  // 手少陰心經
  point({
    id: 'jiquan',
    name: b('極泉', 'Jiquan'),
    code: 'HT1',
    x: 194,
    y: 206,
    location: b('腋窩頂點，腋動脈搏動處', 'Top of the armpit, over the axillary pulse'),
    effect: b('心經起點。寬胸、通利上肢', 'Where the heart channel surfaces. Opens the chest, frees the arm'),
  }),
  point({
    id: 'shaohai',
    name: b('少海', 'Shaohai'),
    code: 'HT3',
    x: 218,
    y: 334,
    location: b('屈肘，肘橫紋內側端與肱骨內上髁連線中點', 'Inner end of the elbow crease, with the elbow bent'),
    effect: b('寧心安神、通絡', 'Calms the mind, frees the channel'),
  }),
  point({
    id: 'tongli',
    name: b('通里', 'Tongli'),
    code: 'HT5',
    x: 243,
    y: 455,
    location: b('腕橫紋上 1 寸，尺側腕屈肌腱橈側', '1 cun above the wrist crease, ulnar side'),
    effect: b('安神、利舌', 'Calms the mind, helps speech'),
  }),
  point({
    id: 'shenmen',
    name: b('神門', 'Shenmen'),
    code: 'HT7',
    x: 247,
    y: 470,
    location: b('腕掌側橫紋尺側端凹陷處', 'Ulnar end of the wrist crease'),
    effect: b('心經原穴。安神助眠要穴', 'Source point of the heart channel. Key point for calm and sleep'),
  }),
  point({
    id: 'shaofu',
    name: b('少府', 'Shaofu'),
    code: 'HT8',
    x: 250,
    y: 520,
    location: b('掌心，第四、五掌骨間，握拳時小指尖處', 'Palm, between the 4th and 5th metacarpals, where the little finger rests in a fist'),
    effect: b('清心瀉火', 'Clears heart fire'),
  }),
  // 手太陽小腸經
  point({
    id: 'houxi',
    name: b('後溪', 'Houxi'),
    code: 'SI3',
    x: 240,
    y: 532,
    location: b('握拳，第五掌指關節後尺側橫紋頭', 'Ulnar end of the palm crease behind the 5th knuckle, with a loose fist'),
    effect: b('八脈交會穴（通督脈）。舒緩頸項', 'Confluent point of the Du vessel. Eases the neck'),
  }),
  point({
    id: 'wangu',
    name: b('腕骨', 'Wangu'),
    code: 'SI4',
    x: 241,
    y: 492,
    location: b('手背尺側，第五掌骨基底與鉤骨間凹陷', 'Ulnar edge of the hand, between the 5th metacarpal base and the hamate'),
    effect: b('小腸經原穴。舒筋活絡', 'Source point of the small intestine channel. Relaxes the sinews'),
  }),
  point({
    id: 'yanglao',
    name: b('養老', 'Yanglao'),
    code: 'SI6',
    x: 243,
    y: 462,
    location: b('前臂背面尺側，尺骨小頭近端橈側凹陷', 'Back of the forearm, by the head of the ulna'),
    effect: b('明目、舒筋，緩解肩背痠痛', 'Helps the eyes, eases shoulder and back ache'),
  }),
  point({
    id: 'tianzong',
    name: b('天宗', 'Tianzong'),
    code: 'SI11',
    x: 176,
    y: 206,
    location: b('背部，肩胛岡下窩中央凹陷處', 'Back, in the centre of the shoulder blade below its spine'),
    effect: b('舒筋，緩解肩背痠痛', 'Eases shoulder-blade and upper-back ache'),
  }),
  point({
    id: 'tinggong',
    name: b('聽宮', 'Tinggong'),
    code: 'SI19',
    x: 129,
    y: 72,
    location: b('耳屏前，張口時凹陷處', 'In front of the ear flap, in the hollow when the mouth opens'),
    effect: b('小腸經終點。聰耳開竅', 'End of the small intestine channel. Helps the ears'),
  }),
]

const helper = (id: string, zh: string, en: string, code: string, x: number, y: number): Acupoint =>
  point({ id, name: b(zh, en), code, x, y })

/** Points that only shape the paths between key points. */
const PATH_POINTS: readonly Acupoint[] = [
  helper('tianfu', '天府', 'Tianfu', 'LU3', 227, 250),
  helper('kongzui', '孔最', 'Kongzui', 'LU6', 255, 380),
  helper('yangxi', '陽溪', 'Yangxi', 'LI5', 279, 470),
  helper('binao', '臂臑', 'Binao', 'LI14', 236, 262),
  helper('quepen', '缺盆', 'Quepen', 'ST12', 140, 150),
  helper('futu', '扶突', 'Futu', 'LI18', 116, 128),
  helper('ximen', '郄門', 'Ximen', 'PC4', 248, 400),
  helper('zhigou', '支溝', 'Zhigou', 'TE6', 249, 428),
  helper('yangchi', '陽池', 'Yangchi', 'TE4', 262, 471),
  helper('jianliao', '肩髎', 'Jianliao', 'TE14', 218, 164),
  helper('tianyou', '天牖', 'Tianyou', 'TE16', 126, 116),
  helper('yifeng', '翳風', 'Yifeng', 'TE17', 133, 94),
  helper('qingling', '青靈', 'Qingling', 'HT2', 209, 280),
  helper('zhizheng', '支正', 'Zhizheng', 'SI7', 228, 396),
  helper('xiaohai', '小海', 'Xiaohai', 'SI8', 213, 326),
  helper('jianzhen', '肩貞', 'Jianzhen', 'SI9', 200, 194),
  helper('tianchuang', '天窗', 'Tianchuang', 'SI16', 122, 124),
  helper('quanliao', '顴髎', 'Quanliao', 'SI18', 117, 82),
]

export const ARM_POINTS: readonly Acupoint[] = [...FINGERTIP_POINTS, ...KEY_POINTS, ...PATH_POINTS]
