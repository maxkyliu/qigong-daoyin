export interface Point {
  readonly x: number
  readonly y: number
}

const round = (n: number): number => Math.round(n * 10) / 10

/** Smooth SVG path through all points (Catmull-Rom converted to cubic Béziers). */
export function smoothPath(points: readonly Point[], tension = 0.5): string {
  if (points.length === 0) return ''
  const [first] = points
  const move = `M${round(first.x)} ${round(first.y)}`
  const k = tension / 3

  const curves = points.slice(1).map((p2, i) => {
    const p1 = points[i]
    const p0 = points[i - 1] ?? p1
    const p3 = points[i + 2] ?? p2
    const c1 = { x: p1.x + (p2.x - p0.x) * k, y: p1.y + (p2.y - p0.y) * k }
    const c2 = { x: p2.x - (p3.x - p1.x) * k, y: p2.y - (p3.y - p1.y) * k }
    return `C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(p2.x)} ${round(p2.y)}`
  })

  return [move, ...curves].join(' ')
}

/** For each point, the 0..1 fraction along the path of the nearest sample. */
export function pointFractions(samples: readonly Point[], points: readonly Point[]): number[] {
  if (samples.length < 2) return points.map(() => 0)
  const last = samples.length - 1
  return points.map((p) => {
    const nearest = samples.reduce(
      (best, s, i) => {
        const d = (s.x - p.x) ** 2 + (s.y - p.y) ** 2
        return d < best.d ? { i, d } : best
      },
      { i: 0, d: Infinity },
    )
    return nearest.i / last
  })
}

/**
 * Offset from the centre while swirling: `turns` clockwise rotations in the first half
 * of progress, then the same number counter-clockwise. Starts and ends at 12 o'clock.
 */
export function swirlOffset(progress: number, radius: number, turns: number): Point {
  const p = Math.min(1, Math.max(0, progress))
  const half = p <= 0.5 ? p / 0.5 : (1 - p) / 0.5
  const angle = half * turns * Math.PI * 2 // screen coords: +angle = clockwise
  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) }
}
