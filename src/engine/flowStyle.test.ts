import { describe, expect, test } from 'vitest'
import { FIVE_ELEMENT_COLORS, isPracticeStyle, PRACTICE_STYLES, STYLE_RATIOS } from '../data/styles'
import { LIMITS } from '../lib/settings'
import { FLOW_MOTION, helixOffset, particleColor, particleColor3D, rippleColor } from './flowStyle'

describe('門派 styles', () => {
  test('four styles, each with a gentle suggested breath ratio inside the app’s limits', () => {
    expect(PRACTICE_STYLES).toEqual(['classic', 'wudang', 'shaolin', 'emei'])
    PRACTICE_STYLES.forEach((s) => {
      const r = STYLE_RATIOS[s]
      expect(r.inhale, s).toBeGreaterThanOrEqual(LIMITS.breathMin)
      expect(r.hold, s).toBeLessThanOrEqual(2) // no long holds, whatever the style
      expect(r.exhale, s).toBeGreaterThanOrEqual(r.inhale)
    })
    expect(isPracticeStyle('emei')).toBe(true)
    expect(isPracticeStyle('wutang')).toBe(false)
  })

  test('classic keeps the yin/yang colours; Wudang alternates two strands; Shaolin is red-gold', () => {
    expect(particleColor('classic', 'yang', 0, 0)).toBe('#ffe08a')
    expect(particleColor('classic', 'yin', 10, 0)).toBe('#2ba6c4')
    expect(particleColor('wudang', 'yang', 0, 0)).not.toBe(particleColor('wudang', 'yang', 1, 0))
    expect(particleColor('wudang', 'yin', 2, 5)).toBe(particleColor('wudang', 'yang', 0, 0))
    expect(particleColor('shaolin', 'yin', 10, 0)).toBe('#e4472b')
  })

  test('in 3D, classic keeps each channel’s colour and the other styles recolour the particles', () => {
    expect(particleColor3D('classic', '#123456', 2)).toBe('#123456')
    expect(particleColor3D('emei', '#123456', 2)).toBe(FIVE_ELEMENT_COLORS[2])
    expect(particleColor3D('wudang', '#123456', 1)).toBe(particleColor('wudang', 'yin', 1, 0))
  })

  test('Emei’s five-element lights travel along the trail and colour the point ripples in turn', () => {
    expect(particleColor('emei', 'yang', 0, 0)).toBe(FIVE_ELEMENT_COLORS[0])
    expect(particleColor('emei', 'yang', 0, 0.5)).toBe(FIVE_ELEMENT_COLORS[1])
    expect(particleColor('emei', 'yang', 4, 0)).toBe(FIVE_ELEMENT_COLORS[4])
    expect(new Set([0, 1, 2, 3, 4].map((n) => rippleColor('emei', 'yin', n))).size).toBe(5)
  })

  test('only Wudang winds its two strands round the path; Shaolin packs its trail tight', () => {
    expect(helixOffset('classic', 3, 1)).toBe(0)
    expect(helixOffset('shaolin', 3, 1)).toBe(0)
    const a = helixOffset('wudang', 2, 1)
    expect(Math.abs(a)).toBeLessThanOrEqual(FLOW_MOTION.wudang.helix)
    expect(Math.sign(helixOffset('wudang', 3, 1))).toBe(-Math.sign(Math.sin(3 * 0.45 + 1.6)))
    expect(FLOW_MOTION.shaolin.spacing).toBeLessThan(FLOW_MOTION.classic.spacing)
  })
})
