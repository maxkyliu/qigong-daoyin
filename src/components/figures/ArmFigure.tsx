/**
 * Upper body from the front for the six hand channels: head, chest and the figure's
 * left arm hanging with the palm forward (thumb outward, fingers down).
 * Midline x = 100; the other half of the chest is drawn faintly for context.
 */

const SKIN = '#262c52'
const EDGE = 'rgba(246,196,83,0.28)'
const FAINT = 'rgba(239,228,204,0.16)'

const TORSO_HALF = 'M100 140 L114 140 C132 146 170 150 198 162 L190 214 C186 260 180 300 178 340 C176 380 182 410 186 432 L100 432 Z'
const ARM =
  'M198 160 C212 158 221 166 219 176 L254 328 C259 362 270 420 278 468 L244 474 C238 430 224 380 216 336 L190 214 Z'
const PALM = 'M244 472 C240 500 238 520 240 541 L289 543 C291 520 290 494 278 466 Z'

/** Fingers as round-capped strokes: [path, width], little finger to thumb. */
const FINGERS: readonly (readonly [string, number])[] = [
  ['M243 538 L238 588', 12],
  ['M255 542 L253 606', 13],
  ['M267 544 L268 618', 14],
  ['M280 541 L287 603', 13],
  ['M280 484 C292 500 300 520 308 548', 15],
]

export function ArmFigure() {
  return (
    <g className="figure figure--arm">
      <defs>
        <linearGradient id="skin-arm" gradientUnits="userSpaceOnUse" x1="100" y1="0" x2="300" y2="0">
          <stop offset="0" stopColor="#272d54" />
          <stop offset="1" stopColor="#1d2240" />
        </linearGradient>
      </defs>
      {/* the other half of the chest, faint */}
      <path d={TORSO_HALF} fill="#1d2240" opacity="0.55" transform="translate(200 0) scale(-1 1)" />
      <path d={TORSO_HALF} fill="url(#skin-arm)" />
      <path d="M88 104 L112 104 L114 142 L86 142 Z" fill={SKIN} />
      <ellipse cx="100" cy="70" rx="32" ry="40" fill={SKIN} stroke={EDGE} strokeWidth="1.2" />
      <ellipse cx="134" cy="77" rx="5" ry="12" fill={SKIN} stroke={EDGE} strokeWidth="1" />
      {/* faint features: brow, eye, nose, mouth */}
      <g fill="none" stroke={FAINT} strokeWidth="1.2" strokeLinecap="round">
        <path d="M107 55 Q115 51 124 54" />
        <path d="M93 55 Q85 51 76 54" />
        <path d="M109 64 Q115 61 121 64" />
        <path d="M91 64 Q85 61 79 64" />
        <path d="M100 62 L98 80 Q100 83 104 81" />
        <path d="M92 95 Q100 98 108 95" />
      </g>
      <path d={ARM} fill={SKIN} />
      {FINGERS.map(([d, w]) => (
        <path key={d} d={d} fill="none" stroke={EDGE} strokeWidth={w + 2.4} strokeLinecap="round" />
      ))}
      {FINGERS.map(([d, w]) => (
        <path key={`f${d}`} d={d} fill="none" stroke={SKIN} strokeWidth={w} strokeLinecap="round" />
      ))}
      <path d={PALM} fill={SKIN} />
      <path d={ARM} fill="none" stroke={EDGE} strokeWidth="1.2" />
      <path d={TORSO_HALF} fill="none" stroke={EDGE} strokeWidth="1.2" />
      {/* clavicle and midline */}
      <path d="M112 150 Q150 152 192 164" fill="none" stroke={FAINT} strokeWidth="1.2" />
      <path d="M100 112 L100 432" fill="none" stroke={FAINT} strokeWidth="1" strokeDasharray="3 5" />
    </g>
  )
}
