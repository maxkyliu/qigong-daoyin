import { meridianAtHour, type Meridian } from '../data/meridians'

/*
 * 子午流注 wheel geometry. Angles are degrees clockwise from the top; the wheel's own
 * face puts 00:00 at the top (子時 straddles it), 15° per hour, 30° per two-hour slot.
 * Turning the wheel by `rotation` brings the slot at angle −rotation under the pointer.
 */

export const DEG_PER_HOUR = 15

/** The difference between two angles, between −180 and 180. */
export const angleDelta = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180

/** Where a clock time sits on the wheel's face. */
export const hourToAngle = (hour: number): number => (((hour * DEG_PER_HOUR) % 360) + 360) % 360

/** Centre of a channel's two-hour slot on the wheel's face. */
export const slotCentre = (m: Meridian): number => hourToAngle(m.startHour + 1)

/** The channel under the top pointer when the wheel is turned by `rotation`. */
export const meridianAtRotation = (rotation: number): Meridian =>
  meridianAtHour(((((-rotation) % 360) + 360) % 360) / DEG_PER_HOUR)

/** The rotation that brings a channel's slot under the pointer, taking the short way round from `current`. */
export const rotationFor = (m: Meridian, current: number): number => current + angleDelta(current, -slotCentre(m))

/** Angle of a point from the wheel's centre, clockwise from the top (screen y points down). */
export const pointerAngle = (dx: number, dy: number): number => ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360
