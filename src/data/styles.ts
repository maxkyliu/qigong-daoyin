import type { BreathRatio } from '../engine/types'

/*
 * 三大門派風格切換器 (spec §6.1): Wudang, Shaolin and Emei. A style changes how the flow
 * is drawn and adds a cue to each practice; it suggests a breath ratio but never
 * changes the user's breathing by itself. 'classic' is the app's own look.
 */

export type PracticeStyle = 'classic' | 'wudang' | 'shaolin' | 'emei'

export const PRACTICE_STYLES: readonly PracticeStyle[] = ['classic', 'wudang', 'shaolin', 'emei']

export const isPracticeStyle = (v: unknown): v is PracticeStyle => PRACTICE_STYLES.includes(v as PracticeStyle)

/** A breath ratio that suits the style, offered as a one-tap suggestion. Short holds only. */
export const STYLE_RATIOS: Readonly<Record<PracticeStyle, BreathRatio>> = {
  classic: { inhale: 4, hold: 0, exhale: 6 },
  // 綿綿不絕的腹式呼吸: long, even belly breathing
  wudang: { inhale: 6, hold: 0, exhale: 8 },
  // 短促吸氣與肌肉瞬間緊繃: a short, strong inhale, a brief firm pause, a long release
  shaolin: { inhale: 3, hold: 2, exhale: 6 },
  // 亦柔亦剛: soft breathing with a light pause at the point
  emei: { inhale: 4, hold: 1, exhale: 6 },
}

/** The five-element lights of the Emei style: wood, fire, earth, metal, water. */
export const FIVE_ELEMENT_COLORS = ['#4fd18b', '#ff5a4e', '#f3c94b', '#eef2ff', '#4b8dff'] as const
