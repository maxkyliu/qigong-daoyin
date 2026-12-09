import { useCallback } from 'react'
import { BREATH_CARDS, CARD_BREATHS, CARD_RATIO, loopChannel, type GuidedBreath } from '../data/meridianBreath'
import type { Meridian } from '../data/meridians'
import type { BreathMoment } from '../lib/breathRun'
import type { Settings } from '../lib/settings'
import { useGuidedBreaths, type GuidedBreaths } from './useGuidedBreaths'

/**
 * Runs one channel's breathing card: six slow breaths, and every frame tells `onBreath`
 * where the breath is and which channel of the 表裡 pair the light rides, so the 3D trail
 * can follow it: the card's channel on one breath, its partner on the other.
 */
export function useCardGuide(
  m: Meridian,
  settings: Settings,
  onBreath: (b: GuidedBreath | null) => void,
  onFinish: (breaths: number) => void,
): GuidedBreaths {
  const { travel } = BREATH_CARDS[m.id]
  const onFrame = useCallback(
    (b: BreathMoment | null) => onBreath(b && { travel, phase: b.phase, progress: b.progress, channelId: loopChannel(m.id, b.phase) }),
    [travel, m.id, onBreath],
  )
  return useGuidedBreaths({ breaths: CARD_BREATHS, ratio: CARD_RATIO, settings, onFrame, onFinish })
}
