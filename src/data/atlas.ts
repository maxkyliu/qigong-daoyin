import type { Bilingual } from './acupoints'
import { SWORDS } from './liumai'

/*
 * 經脈穴位總表 — every pathway the app animates, with its route and key points.
 * 任督 routes follow spec §2.1, the six hand channels §1.4; the six extra vessels
 * use the standard textbook description (the spec gives only the practice routes).
 */

export type AtlasGroup = 'renDu' | 'extra' | 'hand'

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
  /** How the app's animation draws this vessel, when it borrows nearby points. */
  readonly note?: Bilingual
  /** Where to see it animated: a practice routine or a 六脈神劍 sword. */
  readonly link: { readonly route: 'practice' | 'liumai'; readonly arg: string }
}

export const ATLAS_GROUPS: readonly AtlasGroup[] = ['renDu', 'extra', 'hand']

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
    pointIds: ['huiyin', 'dantian', 'shenque', 'jianggong', 'tiantu'],
    confluent: b('公孫（SP4）', 'Gongsun (SP4)'),
    note: b('八脈四的「全脈點亮」以會陰經丹田、神闕至絳宮與天突的中軸示意。', 'Stage 4 draws it as the central axis from Huiyin through the Dantian and navel to the heart region and Tiantu.'),
    link: { route: 'practice', arg: 'bamai4' },
  },
  {
    id: 'dai',
    group: 'extra',
    name: b('帶脈', 'Dai vessel (Belt)'),
    alias: b('約束諸經', 'Binds the vertical channels'),
    route: b('起於季脅，橫行繞腰腹一周，如束帶，約束縱行的各條經脈。', 'Starts below the ribs and circles the waist like a belt, binding the channels that run up and down.'),
    pointIds: ['daimai', 'shenque', 'shenshu'],
    confluent: b('足臨泣（GB41）', 'Zulinqi (GB41)'),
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

const HAND: readonly AtlasChannel[] = SWORDS.map((s) => ({
  id: s.id,
  group: 'hand',
  name: s.meridian,
  alias: s.name,
  route: s.route,
  pointIds: s.keyPoints,
  link: { route: 'liumai', arg: s.id },
}))

export const ATLAS: readonly AtlasChannel[] = [...REN_DU, ...EXTRA, ...HAND]
