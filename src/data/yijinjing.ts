import type { Bilingual } from './acupoints'
import type { HalfBreath } from '../lib/breathRun'

/*
 * 少林《易筋經》預備動功 (spec §6.2): a short standing warm-up before seated 小周天,
 * "伸筋拔骨、旋轉曲伸". The guide names 韋馱獻杵 and a spinal twist; the other moves are
 * classic 易筋經 forms chosen to work the spine in each direction. The step wording is
 * the app's own. Each repetition is one breath into the move and one out of it.
 */

/** How the spine moves: lengthen, turn, bend sideways, bow forward, or stay upright. */
export type SpineAction = 'upright' | 'lengthen' | 'twist' | 'sideBend' | 'bow'

export interface WarmupMove {
  readonly id: 'weituo' | 'tuotian' | 'baDao' | 'tanZhao' | 'dagong' | 'heqi'
  readonly name: Bilingual
  readonly action: SpineAction
  /** The breath that carries the body into the move; the other brings it back. */
  readonly into: HalfBreath
  readonly reps: number
  /** Seconds for each half of a repetition. */
  readonly secs: number
  /** Turns and side bends change sides each repetition. */
  readonly alternates: boolean
  readonly how: Bilingual
  readonly intoCue: Bilingual
  readonly backCue: Bilingual
  /** Shown before the move; for the bending moves. */
  readonly caution?: Bilingual
}

const b = (zh: string, en: string): Bilingual => ({ zh, en })

export const WARMUP: readonly WarmupMove[] = [
  {
    id: 'weituo',
    name: b('韋馱獻杵', 'Weituo presents the pestle'),
    action: 'upright',
    into: 'inhale',
    reps: 3,
    secs: 5,
    alternates: false,
    how: b('兩腳與肩同寬站立，雙掌在胸前合十，指尖向上，肩肘放鬆。', 'Stand with the feet shoulder-width apart, palms together before the chest, fingers up, shoulders and elbows loose.'),
    intoCue: b('頭頂輕輕上領，脊柱一節節豎直。', 'Let the crown float up; the spine stands upright, one bone at a time.'),
    backCue: b('身體不動，呼氣放鬆，心神安定。', 'Stay still and breathe out; the mind settles.'),
  },
  {
    id: 'tuotian',
    name: b('掌托天門', 'Palms hold up the sky'),
    action: 'lengthen',
    into: 'inhale',
    reps: 3,
    secs: 5,
    alternates: false,
    how: b('雙手從胸前翻掌上托到頭頂，掌心向上，眼看手背。', 'Turn the palms and push them up from the chest to above the head, palms facing the sky; look up at the backs of the hands.'),
    intoCue: b('上托，整條脊柱向上拔長。', 'Push up; the whole spine draws long.'),
    backCue: b('雙手從兩側緩緩落下，脊柱放鬆歸位。', 'Lower the arms slowly out to the sides; the spine settles back.'),
  },
  {
    id: 'baDao',
    name: b('九鬼拔馬刀（扭轉脊柱）', 'Nine ghosts draw the sabre (spinal twist)'),
    action: 'twist',
    into: 'exhale',
    reps: 4,
    secs: 5,
    alternates: true,
    how: b('一手繞到頭後扶住後枕，另一手背貼在後腰，骨盆朝前不動。', 'One hand reaches round behind the head, the back of the other rests on the lower back; the hips stay facing forward.'),
    intoCue: b('呼氣，上身慢慢轉向後方，轉動以胸椎為主。', 'Breathe out and turn the upper body slowly round; most of the turn is in the mid-back.'),
    backCue: b('吸氣，轉回正面，換手換邊。', 'Breathe in and turn back to the front; swap hands and sides.'),
    caution: b('只轉到舒服的幅度，腰部不要硬扭。', 'Turn only as far as is comfortable; do not force the lower back.'),
  },
  {
    id: 'tanZhao',
    name: b('青龍探爪', 'Green dragon reaches out its claw'),
    action: 'sideBend',
    into: 'exhale',
    reps: 4,
    secs: 5,
    alternates: true,
    how: b('一手握拳收在腰側，另一手五指成爪，向對側上方探出。', 'One hand rests as a loose fist at the waist; the other, fingers like a claw, reaches up and over to the opposite side.'),
    intoCue: b('呼氣，身體向側彎，拉開另一側的肋間與腰側。', 'Breathe out and bend to the side, opening the ribs and waist on the other side.'),
    backCue: b('吸氣，回正，換邊。', 'Breathe in, come back upright, and change sides.'),
  },
  {
    id: 'dagong',
    name: b('打躬勢', 'Bowing'),
    action: 'bow',
    into: 'exhale',
    reps: 3,
    secs: 6,
    alternates: false,
    how: b('雙手掩耳，膝蓋微屈，從頭頸開始向前低頭彎腰。', 'Hands cover the ears, knees soft; bow forward starting from the head and neck.'),
    intoCue: b('呼氣，從頸椎、胸椎到腰椎，一節一節向前捲下。', 'Breathe out and roll forward one vertebra at a time: neck, mid-back, then lower back.'),
    backCue: b('吸氣，從腰椎開始一節一節捲起，頭最後抬起。', 'Breathe in and roll up from the lower back, one vertebra at a time, the head coming up last.'),
    caution: b('有腰椎問題、高血壓或眼壓高者，只做小幅度低頭即可。', 'With back problems, high blood pressure or high eye pressure, only bow the head a little.'),
  },
  {
    id: 'heqi',
    name: b('一團和氣（收式）', 'One harmonious qi (closing)'),
    action: 'upright',
    into: 'inhale',
    reps: 2,
    secs: 5,
    alternates: false,
    how: b('雙手疊放在下丹田（肚臍下方），站穩。', 'Rest both hands, one over the other, on the lower dantian below the navel; stand steady.'),
    intoCue: b('吸氣，感覺脊柱正直、筋骨柔順。', 'Breathe in; feel the spine upright and the sinews supple.'),
    backCue: b('呼氣，氣沉丹田，準備坐下練小周天。', 'Breathe out; qi sinks to the dantian; get ready to sit for the Orbit.'),
  },
]

export const WARMUP_ROUTINE_ID = 'yjj-warmup'

/** One half of a repetition. */
export interface WarmupBeat {
  readonly move: WarmupMove
  readonly moveIndex: number
  readonly rep: number
  /** Into the move, or back out of it. */
  readonly isInto: boolean
  readonly breath: HalfBreath
  /** For turns and side bends: 1 to the left, −1 to the right. */
  readonly side: 1 | -1
  readonly start: number
  readonly secs: number
}

const other = (b: HalfBreath): HalfBreath => (b === 'inhale' ? 'exhale' : 'inhale')

export const WARMUP_BEATS: readonly WarmupBeat[] = (() => {
  let t = 0
  return WARMUP.flatMap((move, moveIndex) =>
    Array.from({ length: move.reps }, (_, rep) => [true, false].map((isInto) => {
      const beat: WarmupBeat = {
        move,
        moveIndex,
        rep,
        isInto,
        breath: isInto ? move.into : other(move.into),
        side: move.alternates && rep % 2 === 1 ? -1 : 1,
        start: t,
        secs: move.secs,
      }
      t += move.secs
      return beat
    })).flat(),
  )
})()

export const WARMUP_TOTAL = WARMUP_BEATS.reduce((s, b) => s + b.secs, 0)

export interface WarmupMoment {
  readonly beat: WarmupBeat
  readonly beatIndex: number
  /** 0..1 through the beat. */
  readonly progress: number
  readonly secondsLeft: number
  /** How far into the move the body is, 0 (neutral) to 1 (full). */
  readonly amount: number
}

const easeInOut = (x: number): number => -(Math.cos(Math.PI * x) - 1) / 2

/** Where the warm-up stands `t` seconds in. */
export function warmupAt(t: number): WarmupMoment {
  const clamped = Math.min(Math.max(t, 0), WARMUP_TOTAL - 1e-6)
  const beatIndex = WARMUP_BEATS.findIndex((b) => clamped < b.start + b.secs)
  const beat = WARMUP_BEATS[beatIndex]
  const progress = (clamped - beat.start) / beat.secs
  const k = easeInOut(progress)
  return { beat, beatIndex, progress, secondsLeft: Math.ceil(beat.secs - (clamped - beat.start)), amount: Math.max(0, beat.isInto ? k : 1 - k) }
}
