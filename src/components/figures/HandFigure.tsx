/**
 * Forearm and hand, palm towards you, fingers up (0 0 300 560 box):
 * elbow at the bottom, wrist crease at y 326, thumb on the right.
 */

const SKIN = '#262c52'
const EDGE = 'rgba(246,196,83,0.28)'

const FOREARM = 'M112 540 C114 470 118 380 121 330 L181 330 C184 380 188 470 192 540 Z'
const PALM = 'M121 332 C104 304 101 254 106 214 C130 206 170 204 192 210 C198 246 198 296 181 332 Z'

/** Fingers as round-capped strokes: [path, width]. */
const FINGERS: readonly (readonly [string, number])[] = [
  ['M115 216 L110 134', 17], // little
  ['M137 210 L134 100', 19], // ring
  ['M159 208 L160 86', 20], // middle
  ['M182 212 L188 102', 19], // index
  ['M190 292 C210 268 228 240 244 204', 22], // thumb
]

export function HandFigure() {
  return (
    <g className="figure figure--hand">
      <defs>
        <linearGradient id="skin-hand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1d2240" />
          <stop offset="0.5" stopColor="#272d54" />
          <stop offset="1" stopColor="#1b203d" />
        </linearGradient>
      </defs>
      <path d={FOREARM} fill="url(#skin-hand)" />
      {FINGERS.map(([d, w]) => (
        <path key={d} d={d} fill="none" stroke={EDGE} strokeWidth={w + 2.4} strokeLinecap="round" />
      ))}
      {FINGERS.map(([d, w]) => (
        <path key={`f${d}`} d={d} fill="none" stroke={SKIN} strokeWidth={w} strokeLinecap="round" />
      ))}
      <path d={PALM} fill={SKIN} />
      <path d={FOREARM} fill="none" stroke={EDGE} strokeWidth="1.2" />
      {/* wrist crease */}
      <path d="M124 330 C140 335 162 335 178 330" fill="none" stroke={EDGE} strokeWidth="1" />
    </g>
  )
}
