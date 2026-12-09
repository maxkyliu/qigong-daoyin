import type { Bilingual } from './acupoints'
import type { Meridian, OrganId } from './meridians'

/*
 * 峨眉派「六音聲波療癒」(spec §6.3): six sounds, each traditionally matched to an organ.
 * The guide gives the sound, the organ and its traditional effect; the mouth shapes
 * are the app's own short descriptions. Sounds are voiced softly on a long out-breath.
 */

export interface HealingSound {
  readonly id: 'xu' | 'he' | 'hu' | 'si' | 'chui' | 'xi'
  readonly char: string
  readonly pinyin: string
  readonly organ: OrganId
  /** The organ's channel, drawn on the 3D map. */
  readonly meridianId: Meridian['id']
  /** The guide's traditional effect. */
  readonly effect: Bilingual
  readonly mouth: Bilingual
}

const b = (zh: string, en: string): Bilingual => ({ zh, en })

export const SIX_SOUNDS: readonly HealingSound[] = [
  {
    id: 'xu',
    char: '噓',
    pinyin: 'xū',
    organ: 'liver',
    meridianId: 'LR',
    effect: b('舒肝理氣、平息怒氣。', 'Traditionally soothes the liver and calms anger.'),
    mouth: b('嘴角向後拉，上下牙齒對齊、留一點縫，氣從牙縫兩側輕輕呼出。', 'Draw the corners of the mouth back, teeth level with a small gap; breathe out softly through the gaps at the sides.'),
  },
  {
    id: 'he',
    char: '呵',
    pinyin: 'hē',
    organ: 'heart',
    meridianId: 'HT',
    effect: b('清心瀉火、舒緩心悸與焦慮。', 'Traditionally clears heat from the heart and eases palpitations and anxiety.'),
    mouth: b('口微張、下巴放鬆，舌尖輕抵下齒，氣從舌面與上顎之間呼出。', 'Mouth a little open, jaw loose, tongue tip resting on the lower teeth; breathe out between the tongue and the palate.'),
  },
  {
    id: 'hu',
    char: '呼',
    pinyin: 'hū',
    organ: 'spleen',
    meridianId: 'SP',
    effect: b('健脾和胃、促進運化。', 'Traditionally strengthens the spleen and stomach and helps digestion.'),
    mouth: b('嘴唇撮圓成管狀，舌頭平放微微後縮，氣從唇中呼出。', 'Round the lips into a small tube, tongue flat and drawn back a little; breathe out through the lips.'),
  },
  {
    id: 'si',
    char: '呬',
    pinyin: 'sī',
    organ: 'lung',
    meridianId: 'LU',
    effect: b('宣肺理氣、緩解呼吸道緊張。', 'Traditionally opens the lungs and eases tightness in the airways.'),
    mouth: b('上下門牙對齊輕合、留小縫，舌尖抵下齒背，氣從齒縫呼出。', 'Front teeth lightly together with a small gap, tongue tip behind the lower teeth; breathe out through the gap.'),
  },
  {
    id: 'chui',
    char: '吹',
    pinyin: 'chuī',
    organ: 'kidney',
    meridianId: 'KI',
    effect: b('滋陰補腎、引火歸元。', 'Traditionally nourishes the kidneys and draws heat back down to its source.'),
    mouth: b('舌頭後收、嘴角向後，嘴唇微張，氣從舌兩側經唇間呼出。', 'Tongue drawn back, mouth corners back, lips slightly apart; breathe out past the sides of the tongue and between the lips.'),
  },
  {
    id: 'xi',
    char: '嘻',
    pinyin: 'xī',
    organ: 'tripleBurner',
    meridianId: 'TE',
    effect: b('通調百脈、平衡自律神經。', 'Traditionally frees all the channels and balances the autonomic nervous system.'),
    mouth: b('嘴角微微後引像淺笑，上下齒輕合，氣從齒間呼出。', 'Corners of the mouth drawn back as in a faint smile, teeth lightly together; breathe out between the teeth.'),
  },
]

/** Breaths for one sound on its own, and for each sound in the full set. */
export const SINGLE_BREATHS = 6
export const SET_BREATHS_EACH = 3

/** In through the nose, then a long, soft sounding out-breath. */
export const SOUND_RATIO = { inhale: 4, exhale: 8 } as const

export const SOUNDS_SET_ID = 'sounds-all'
export const soundRoutineId = (id: HealingSound['id']): string => `sound-${id}`
export const isSoundRoutineId = (id: string | undefined): boolean => /^sound(s-all|-[a-z]{2,4})$/.test(id ?? '')

export function findSound(id: string | undefined): HealingSound | undefined {
  return SIX_SOUNDS.find((s) => s.id === id)
}

/** Which sound the full set is on at breath `breath` (0-based). */
export const soundAtSetBreath = (breath: number): HealingSound =>
  SIX_SOUNDS[Math.min(SIX_SOUNDS.length - 1, Math.floor(breath / SET_BREATHS_EACH))]
