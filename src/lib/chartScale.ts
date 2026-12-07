const TICKS = 3

/** Round, evenly spaced y ticks that cover the data with a little room. */
export function yTicks(values: readonly number[]): number[] {
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  const span = Math.max(hi - lo, 4)
  const step = [1, 2, 5, 10, 20, 50].find((s) => (span * 1.2) / s <= TICKS + 1) ?? 100
  const start = Math.floor((lo - span * 0.1) / step) * step
  const count = Math.ceil((hi + span * 0.1 - start) / step) + 1
  return Array.from({ length: count }, (_, i) => start + i * step)
}

