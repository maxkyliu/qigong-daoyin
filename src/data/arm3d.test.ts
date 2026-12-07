import { describe, expect, test } from 'vitest'
import { armPoint3D } from './arm3d'
import { SWORDS } from './liumai'

describe('3D arm positions', () => {
  test('every point of the six routes has a 3D position', () => {
    SWORDS.flatMap((s) => s.pathway).forEach((id) => expect(() => armPoint3D(id), id).not.toThrow())
  })

  test('yin channels on the palm side (front), yang on the back', () => {
    expect(armPoint3D('neiguan').z).toBeGreaterThan(0) // pericardium, palm side
    expect(armPoint3D('waiguan').z).toBeLessThan(0) // triple burner, back of the forearm
    expect(armPoint3D('chize').z).toBeGreaterThan(armPoint3D('shaoshang').z) // the arm is thicker than the thumb
  })

  test('chest, back and face points use set depths', () => {
    expect(armPoint3D('tianzong').z).toBeLessThan(-30) // shoulder blade
    expect(armPoint3D('yingxiang').z).toBeGreaterThan(20) // beside the nose
    expect(armPoint3D('shuigou')).toMatchObject({ x: 0 })
  })

  test('points off the arm figure are refused', () => {
    expect(() => armPoint3D('baihui')).toThrow(/not on the arm figure/)
  })
})
