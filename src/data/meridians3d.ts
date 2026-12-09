import type { Vec3 } from './body3d'
import type { Meridian, OrganId } from './meridians'

/*
 * 3D paths of the twelve channels and the organs they belong to, on the 360° body
 * (buildBody in components/three3d.ts; units are the flat figures', y up, +z front,
 * +x the figure's left). Schematic: each path keeps to the right face of the limb
 * and the right part of the trunk, not to millimetre point locations.
 * Paths run the way the qi flows (手三陰 chest→hand, 手三陽 hand→head,
 * 足三陽 head→foot, 足三陰 foot→chest) and are drawn on the figure's left; the
 * view mirrors them to the right.
 */

/** Angle round a limb, in degrees: 0 outer side, 90 front, 180 inner side, 270 back. */
type Face = number

const ARM = [
  { x: 58, y: 158, z: 0 }, // shoulder
  { x: 79, y: 64, z: 2 }, // elbow
  { x: 89, y: -22, z: 5 }, // wrist
] as const
const ARM_RADIUS = [12.5, 10.5]
const LEG = [
  { x: 26, y: -62, z: 0 }, // hip
  { x: 24, y: -162, z: 2 }, // knee
  { x: 21, y: -256, z: -2 }, // ankle
] as const
const LEG_RADIUS = [20.5, 13.5]

const lerp = (a: Vec3, b: Vec3, k: number): Vec3 => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k })

/** A point on a limb's surface: t from 0 (top) through 1 (elbow / knee) to 2 (wrist / ankle). */
function onLimb(axis: readonly Vec3[], radii: readonly number[], t: number, face: Face): Vec3 {
  const seg = t < 1 ? 0 : 1
  const c = lerp(axis[seg], axis[seg + 1], t - seg)
  const r = radii[seg]
  const a = (face * Math.PI) / 180
  return { x: c.x + r * Math.cos(a), y: c.y, z: c.z + r * Math.sin(a) }
}

const LIMB_STEPS = [0.1, 0.5, 1, 1.5, 1.92]
const down = (axis: readonly Vec3[], radii: readonly number[], face: Face): Vec3[] =>
  LIMB_STEPS.map((t) => onLimb(axis, radii, t, face))
const armDown = (face: Face): Vec3[] => down(ARM, ARM_RADIUS, face)
const legDown = (face: Face): Vec3[] => down(LEG, LEG_RADIUS, face)
const up = (pts: Vec3[]): Vec3[] => [...pts].reverse()

const p = (x: number, y: number, z: number): Vec3 => ({ x, y, z })

/** Fingertips and toe tips, palm facing forward. */
const TIP = {
  thumb: p(99, -60, 15),
  index: p(96, -73, 11),
  middle: p(92, -75, 8),
  ring: p(89, -73, 5),
  little: p(86, -69, 2),
  bigToe: p(17, -284, 36),
  secondToe: p(22, -285, 37),
  fourthToe: p(29, -284, 34),
  littleToe: p(32, -284, 30),
}

export const MERIDIAN_PATHS: Readonly<Record<Meridian['id'], readonly Vec3[]>> = {
  LU: [p(8, 46, 30), p(30, 120, 30), p(42, 146, 26), ...armDown(60), p(97, -42, 15), TIP.thumb],
  LI: [TIP.index, p(95, -44, 0), ...up(armDown(-60)), p(52, 168, -2), p(16, 196, 8), p(14, 228, 26), p(6, 238, 34)],
  ST: [
    p(10, 246, 33),
    p(14, 226, 30),
    p(20, 214, 20),
    p(14, 190, 14),
    p(26, 140, 37),
    p(22, 80, 34),
    p(14, 24, 34),
    p(16, -44, 30),
    ...legDown(60).slice(1),
    TIP.secondToe,
  ],
  SP: [TIP.bigToe, p(14, -262, 12), ...up(legDown(150)).slice(1), p(22, -30, 30), p(28, 26, 32), p(36, 92, 32), p(44, 132, 16)],
  HT: [p(8, 112, 10), p(42, 150, 6), ...armDown(130), p(87, -44, 13), TIP.little],
  SI: [TIP.little, p(85, -44, 1), ...up(armDown(-130)), p(40, 140, -34), p(20, 160, -26), p(16, 196, -4), p(18, 226, 22), p(28, 240, 10)],
  BL: [
    p(5, 248, 34),
    p(8, 270, 26),
    p(8, 283, 2),
    p(8, 258, -28),
    p(9, 206, -14),
    p(15, 150, -38),
    p(15, 60, -32),
    p(14, -30, -34),
    ...legDown(-90).slice(1),
    p(27, -262, -8),
    TIP.littleToe,
  ],
  KI: [p(26, -287, 24), p(23, -290, 14), p(16, -258, -8), ...up(legDown(210)).slice(1), p(6, -56, 6), p(5, 10, 32), p(10, 120, 38), p(10, 170, 22)],
  PC: [p(30, 132, 34), p(46, 146, 18), ...armDown(95), p(92, -46, 17), TIP.middle],
  TE: [TIP.ring, p(90, -44, -3), ...up(armDown(-95)), p(50, 170, -6), p(18, 202, -6), p(32, 236, -6), p(24, 256, 26)],
  GB: [
    p(24, 248, 26),
    p(34, 262, 6),
    p(30, 274, -14),
    p(32, 232, -12),
    p(14, 206, -14),
    p(40, 172, -4),
    p(46, 110, 6),
    p(40, 26, 4),
    p(44, -44, -8),
    ...legDown(0).slice(1),
    p(29, -264, 12),
    TIP.fourthToe,
  ],
  LR: [TIP.bigToe, p(20, -272, 26), p(18, -258, 12), ...up(legDown(170)).slice(1), p(8, -50, 26), p(18, 20, 32), p(26, 90, 36)],
}

export interface OrganShape {
  readonly centre: Vec3
  readonly radius: Vec3
  /** Drawn on both sides of the body (lungs, kidneys). */
  readonly isPaired?: boolean
}

/**
 * The organs, as soft glass shapes in the trunk (chest centre y 110, abdomen y 25,
 * pelvis y −35). 三焦 has no single organ, so it is drawn as its three regions.
 */
export const ORGAN_SHAPES: Readonly<Record<OrganId, readonly OrganShape[]>> = {
  lung: [{ centre: p(22, 128, 0), radius: p(17, 36, 21), isPaired: true }],
  heart: [{ centre: p(8, 110, 10), radius: p(12, 14, 11) }],
  pericardium: [{ centre: p(8, 110, 10), radius: p(16, 18, 15) }],
  liver: [{ centre: p(-16, 70, 8), radius: p(26, 13, 20) }],
  gallbladder: [{ centre: p(-14, 58, 20), radius: p(5, 7, 5) }],
  stomach: [{ centre: p(15, 62, 14), radius: p(15, 11, 11) }],
  spleen: [{ centre: p(30, 70, -8), radius: p(7, 11, 7) }],
  kidney: [{ centre: p(14, 46, -18), radius: p(7, 11, 6), isPaired: true }],
  smallIntestine: [{ centre: p(0, 8, 14), radius: p(20, 15, 13) }],
  largeIntestine: [
    { centre: p(-24, 12, 12), radius: p(7, 22, 8) },
    { centre: p(0, 36, 14), radius: p(26, 6, 8) },
    { centre: p(24, 12, 12), radius: p(7, 22, 8) },
  ],
  bladder: [{ centre: p(0, -40, 18), radius: p(10, 9, 9) }],
  tripleBurner: [
    { centre: p(0, 118, 4), radius: p(40, 34, 28) },
    { centre: p(0, 58, 6), radius: p(34, 20, 26) },
    { centre: p(0, -6, 6), radius: p(32, 26, 26) },
  ],
}
