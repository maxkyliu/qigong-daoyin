import type { Bilingual } from './acupoints'
import { SWORDS } from './liumai'
import { findMeridian } from './meridians'

/*
 * 經脈穴位總表 — every pathway the app animates, with its route and key points.
 * 任督 routes follow spec §3.1, the six hand channels §2; the six extra vessels
 * use the standard textbook description (the spec gives only the practice routes).
 * Nerves, functions and the key points of 帶・衝・腎 follow the master table (§7).
 */

export type AtlasGroup = 'renDu' | 'extra' | 'hand' | 'leg'

export interface AtlasChannel {
  readonly id: string
  readonly group: AtlasGroup
  readonly name: Bilingual
  /** e.g. 陽脈之海 */
  readonly alias?: Bilingual
  readonly route: Bilingual
  /** Key points, as acupoint ids in route order. */
  readonly pointIds: readonly string[]
  /** 八脈交會穴: the limb point that opens this extra vessel. */
  readonly confluent?: Bilingual
  /** 現代神經解剖對應 (master table, §7). */
  readonly nerve?: Bilingual
  /** 氣功導引預期效益: the traditional functions the master table lists (§7). */
  readonly benefit?: Bilingual
  /** How the app's animation draws this vessel, when it borrows nearby points. */
  readonly note?: Bilingual
  /** Where to see it animated: a practice routine or a 六脈神劍 sword. */
  readonly link: { readonly route: 'practice' | 'liumai'; readonly arg: string }
}

export const ATLAS_GROUPS: readonly AtlasGroup[] = ['renDu', 'extra', 'hand', 'leg']

const b = (zh: string, en: string): Bilingual => ({ zh, en })

const REN_DU: readonly AtlasChannel[] = [
  {
    id: 'du',
    group: 'renDu',
    name: b('督脈', 'Du vessel (Governing)'),
    alias: b('陽脈之海・共 28 穴', 'Sea of the yang channels · 28 points'),
    route: b(
      '起於小腹內，下出會陰，向後沿脊柱內部上行，經腰俞、命門、身柱、大椎，過項後風府進入腦內，上達巔頂百會，再沿前額下行至鼻柱、人中，止於上唇內之齦交。總制全身陽氣，與腦、髓、脊柱息息相關。',
      'Starts inside the lower abdomen, emerges at the perineum and rises inside the spine through Yaoshu, Mingmen, Shenzhu and Dazhui, past Fengfu at the nape into the brain, up to Baihui at the crown, then down the forehead and nose to Renzhong, ending inside the upper lip at Yinjiao. Governs the body’s yang; closely tied to the brain, marrow and spine.',
    ),
    pointIds: ['weilu', 'mingmen', 'jiaji', 'dazhui', 'fengfu', 'yuzhen', 'baihui', 'yintang', 'shuigou'],
    confluent: b('後溪（SI3）', 'Houxi (SI3)'),
    nerve: b('脊神經後支、中樞神經系統', 'Posterior branches of the spinal nerves; the central nervous system'),
    benefit: b('總督全身陽氣、升舉陽氣、安神醒腦', 'Governs the body’s yang and lifts it; calms the spirit and clears the head'),
    link: { route: 'practice', arg: 'xiaozhoutian' },
  },
  {
    id: 'ren',
    group: 'renDu',
    name: b('任脈', 'Ren vessel (Conception)'),
    alias: b('陰脈之海・共 24 穴', 'Sea of the yin channels · 24 points'),
    route: b(
      '起於小腹胞中，下出會陰，向上經曲骨、中極、關元、氣海、神闕（肚臍）、中脘、膻中、天突、廉泉，上行環繞口唇，經面部進入目眶下。主導全身陰血與臟腑養份。',
      'Starts in the lower abdomen, emerges at the perineum and rises through Qugu, Zhongji, Guanyuan, Qihai, Shenque (navel), Zhongwan, Danzhong, Tiantu and Lianquan, circles the lips and enters below the eyes. Governs the body’s yin and blood.',
    ),
    pointIds: ['huiyin', 'guanyuan', 'qihai', 'shenque', 'zhongwan', 'danzhong', 'tiantu', 'lianquan', 'chengjiang'],
    confluent: b('列缺（LU7）', 'Lieque (LU7)'),
    nerve: b('肋間神經前皮支、腹壁神經叢、自律神經叢', 'Anterior cutaneous branches of the intercostal nerves, abdominal wall plexus, autonomic plexuses'),
    benefit: b('主導全身陰血、寬胸理氣、培元固本、調節自律神經', 'Governs yin and blood, opens the chest, strengthens the root, steadies the autonomic nervous system'),
    link: { route: 'practice', arg: 'xiaozhoutian' },
  },
]

const EXTRA: readonly AtlasChannel[] = [
  {
    id: 'chong',
    group: 'extra',
    name: b('衝脈', 'Chong vessel (Penetrating)'),
    alias: b('十二經脈之海・血海', 'Sea of the twelve channels · sea of blood'),
    route: b(
      '起於胞中，下出會陰，與足少陰腎經並行，夾臍上行至胸中而散，再上行至咽喉，環繞口唇。',
      'Starts in the lower abdomen, emerges at the perineum, rises alongside the kidney channel beside the navel and disperses in the chest, then continues to the throat and around the lips.',
    ),
    pointIds: ['huiyin', 'henggu', 'qixue', 'yinjiao', 'youmen'],
    confluent: b('公孫（SP4）', 'Gongsun (SP4)'),
    nerve: b('髂腹下神經、腰骶神經叢、交感神經幹', 'Iliohypogastric nerve, lumbosacral plexus, sympathetic trunk'),
    benefit: b('調理氣血、調節月經與生殖機能、貫通上下氣機', 'Regulates qi and blood, menstruation and reproduction; links the upper and lower body'),
    note: b('八脈四的「全脈點亮」以會陰經丹田、神闕至絳宮與天突的中軸示意。', 'Stage 4 draws it as the central axis from Huiyin through the Dantian and navel to the heart region and Tiantu.'),
    link: { route: 'practice', arg: 'bamai4' },
  },
  {
    id: 'dai',
    group: 'extra',
    name: b('帶脈', 'Dai vessel (Belt)'),
    alias: b('約束諸經', 'Binds the vertical channels'),
    route: b(
      '起於季脅，斜向下行，橫行繞腰腹一周，如束帶，約束縱行的各條經脈，交會於足少陽膽經。',
      'Starts below the ribs, slants down and circles the waist like a belt, binding the channels that run up and down; it meets the gallbladder channel.',
    ),
    pointIds: ['daimai', 'wushu', 'weidao'],
    confluent: b('足臨泣（GB41）', 'Zulinqi (GB41)'),
    nerve: b('腰神經後支、前外側腹壁神經', 'Posterior branches of the lumbar nerves; nerves of the front and side abdominal wall'),
    benefit: b('約束諸經、固攝下焦、協調軀幹旋轉與氣血運行', 'Binds the channels, secures the lower burner, coordinates turning of the trunk'),
    note: b('八脈二的環腰路線經帶脈穴、神闕與腎俞示意。', 'Stage 2 draws the belt through Daimai, the navel and Shenshu.'),
    link: { route: 'practice', arg: 'bamai2' },
  },
  {
    id: 'yangqiao',
    group: 'extra',
    name: b('陽蹻脈', 'Yang Qiao vessel (Yang Heel)'),
    route: b(
      '起於足跟外側（申脈），沿外踝後上行，經下肢外側、脅肋、肩部，上頸至目內眥。主一身左右之陽，司眼瞼開合。',
      'Starts at the outer heel (Shenmai), rises behind the outer ankle along the outer leg, flank and shoulder, up the neck to the inner corner of the eye. Governs the yang of each side and the opening of the eyes.',
    ),
    pointIds: ['shenmai'],
    confluent: b('申脈（BL62）', 'Shenmai (BL62)'),
    note: b('八脈三的下肢外側路線借用環跳、風市、陽陵泉、懸鐘示意。', 'Stage 3 draws the outer-leg route through Huantiao, Fengshi, Yanglingquan and Xuanzhong.'),
    link: { route: 'practice', arg: 'bamai3' },
  },
  {
    id: 'yinqiao',
    group: 'extra',
    name: b('陰蹻脈', 'Yin Qiao vessel (Yin Heel)'),
    route: b(
      '起於足跟內側（照海），沿內踝上行，經下肢內側、會陰、腹胸，上至咽喉，到目內眥與陽蹻脈會合。',
      'Starts at the inner heel (Zhaohai), rises along the inner ankle and inner leg, through the perineum, abdomen and chest to the throat, meeting the Yang Qiao at the inner corner of the eye.',
    ),
    pointIds: ['zhaohai'],
    confluent: b('照海（KI6）', 'Zhaohai (KI6)'),
    note: b('八脈三的下肢內側路線借用三陰交、陰陵泉、陰包示意。', 'Stage 3 draws the inner-leg route through Sanyinjiao, Yinlingquan and Yinbao.'),
    link: { route: 'practice', arg: 'bamai3' },
  },
  {
    id: 'yangwei',
    group: 'extra',
    name: b('陽維脈', 'Yang Wei vessel (Yang Linking)'),
    route: b(
      '起於足跟外側（金門），沿下肢外側上行，經脅肋、肩部、頸後，上頭與督脈會於風府、啞門。維繫諸陽經。',
      'Starts at the outer heel (Jinmen), rises along the outer leg, flank, shoulder and back of the neck to the head, meeting the Du vessel at Fengfu and Yamen. Links the yang channels.',
    ),
    pointIds: ['waiguan', 'fengfu'],
    confluent: b('外關（TE5）', 'Waiguan (TE5)'),
    note: b('八脈二的手臂外側路線經外關示意。', 'Stage 2 draws the outer-arm route through Waiguan.'),
    link: { route: 'practice', arg: 'bamai2' },
  },
  {
    id: 'yinwei',
    group: 'extra',
    name: b('陰維脈', 'Yin Wei vessel (Yin Linking)'),
    route: b(
      '起於小腿內側（築賓），沿下肢內側上行，經腹部、胸部，至咽喉與任脈會於天突、廉泉。維繫諸陰經。',
      'Starts on the inner calf (Zhubin), rises along the inner leg, abdomen and chest to the throat, meeting the Ren vessel at Tiantu and Lianquan. Links the yin channels.',
    ),
    pointIds: ['neiguan', 'tiantu', 'lianquan'],
    confluent: b('內關（PC6）', 'Neiguan (PC6)'),
    note: b('八脈二的手臂內側路線經內關示意。', 'Stage 2 draws the inner-arm route through Neiguan.'),
    link: { route: 'practice', arg: 'bamai2' },
  },
]

/** Master-table functions of the six hand channels; their nerves come from the swords. */
const HAND_BENEFIT: Readonly<Record<string, Bilingual>> = {
  shaoshang: b('宣肺平喘、寬胸利咽、舒緩呼吸道緊張與手臂麻木', 'Eases the lungs and breathing, opens the chest and throat, relieves arm numbness'),
  shangyang: b('清熱瀉火、通絡止痛、舒緩頭痛牙痛與調節腸胃', 'Clears heat, frees the channel, eases headache and toothache, settles the gut'),
  zhongchong: b('寧心安神、開竅蘇厥、調節心率與舒緩壓力焦慮', 'Calms the heart and mind, revives, steadies the heart rate, eases stress'),
  guanchong: b('瀉熱開竅、解表通絡、舒緩頭痛耳鳴與通暢氣機', 'Clears heat, frees the channel, eases headache and ringing ears'),
  shaochong: b('寧心安神、清心瀉火、改善心悸、失眠與手心發熱', 'Calms the heart; helps with palpitations, poor sleep and hot palms'),
  shaoze: b('溫通經絡、解表散寒、舒緩頸項僵硬與肩背痠痛', 'Warms the channel, dispels cold, eases a stiff neck and aching shoulders'),
}

const HAND: readonly AtlasChannel[] = SWORDS.map((s) => ({
  id: s.id,
  group: 'hand',
  name: s.meridian,
  alias: s.name,
  route: s.route,
  pointIds: s.keyPoints,
  nerve: s.nerve,
  benefit: HAND_BENEFIT[s.id],
  link: { route: 'liumai', arg: s.id },
}))

const KIDNEY = findMeridian('KI')

const LEG: readonly AtlasChannel[] = [
  {
    id: 'kidney',
    group: 'leg',
    name: b('足少陰腎經', 'Foot Shaoyin Kidney channel'),
    alias: b('湧泉接地', 'Yongquan grounding'),
    route: KIDNEY.route,
    pointIds: KIDNEY.pointIds,
    nerve: b('脛神經、腰骶神經叢', 'Tibial nerve, lumbosacral plexus'),
    benefit: b('滋陰降火、引火歸元、改善失眠與下肢循環', 'Nourishes yin, draws heat down, helps sleep and circulation in the legs'),
    note: b('八脈三以湧泉作下肢接地的終點。', 'Stage 3 ends its leg circuit at Yongquan to ground the breath.'),
    link: { route: 'practice', arg: 'bamai3' },
  },
]

export const ATLAS: readonly AtlasChannel[] = [...REN_DU, ...EXTRA, ...HAND, ...LEG]
