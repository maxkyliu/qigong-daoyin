/** Front-view standing figure, arms slightly away from the body. Same 0 0 300 620 box, midline x = 150. */

// one half of the body outline, from the crown down the right-hand side to the crotch
const HALF_OUTLINE = [
  'M150 28 C168 28 182 44 182 66 C182 88 172 104 162 110 L162 126',
  'C176 132 198 134 210 144 C218 152 216 168 206 182',
  'C198 214 186 248 186 282 C186 306 198 326 198 350',
  'C198 400 192 440 188 470 C185 510 183 545 180 568',
  'C180 582 200 588 206 596 C206 602 196 603 160 602',
  'C157 590 159 580 159 568 C159 530 161 500 161 470',
  'C161 430 159 396 152 374 L150 374',
].join(' ')

const HALF_FILL = `${HALF_OUTLINE} Z`
const ARM = 'M209 152 C222 200 232 262 238 330'
const MIRROR = 'translate(300 0) scale(-1 1)'

function Half() {
  return (
    <>
      <path d={HALF_FILL} fill="url(#skin-front)" />
      <path d={ARM} fill="none" stroke="#262c52" strokeWidth="21" strokeLinecap="round" />
      <ellipse cx="241" cy="352" rx="9.5" ry="20" transform="rotate(-6 241 352)" fill="#262c52" />
      <path d={HALF_OUTLINE} fill="none" stroke="rgba(246,196,83,0.28)" strokeWidth="1.2" />
    </>
  )
}

export function FrontFigure() {
  return (
    <g className="figure figure--front">
      <Half />
      <g transform={MIRROR}>
        <Half />
      </g>
      {/* 帶脈 — the belt vessel, a faint ring around the waist */}
      <ellipse className="belt-ring" cx="150" cy="288" rx="37" ry="7" />
    </g>
  )
}
