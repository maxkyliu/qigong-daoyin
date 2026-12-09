import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { MERIDIANS, neighbour, slotLabel, type Meridian } from '../data/meridians'
import { useI18n } from '../i18n/I18nProvider'
import { angleDelta, DEG_PER_HOUR, hourToAngle, meridianAtRotation, pointerAngle, rotationFor, slotCentre } from '../lib/ziwu'

const SIZE = 340
const C = SIZE / 2
const R_OUT = 148
const R_MID = 110
const R_IN = 72
const R_HUB = 58
const TURN_MS = 450
/** Pointer travel (degrees) below which a press counts as a tap on a slot. */
const TAP_DEGREES = 4
const SLOT_DEGREES = 2 * DEG_PER_HOUR

interface ZiwuWheelProps {
  selected: Meridian
  onSelect: (m: Meridian) => void
  /** Clock time now, in hours (e.g. 14.5), marked by a hand on the wheel. */
  nowHour: number
  reducedMotion: boolean
}

interface Point {
  readonly x: number
  readonly y: number
}

/** A point at radius r and angle a (degrees clockwise from the top). */
const polar = (r: number, a: number): Point => {
  const rad = (a * Math.PI) / 180
  return { x: C + r * Math.sin(rad), y: C - r * Math.cos(rad) }
}

/** An annular sector between two radii, from angle a0 to a1. */
function sectorPath(a0: number, a1: number): string {
  const [o0, o1, i1, i0] = [polar(R_OUT, a0), polar(R_OUT, a1), polar(R_IN, a1), polar(R_IN, a0)]
  return `M${o0.x} ${o0.y}A${R_OUT} ${R_OUT} 0 0 1 ${o1.x} ${o1.y}L${i1.x} ${i1.y}A${R_IN} ${R_IN} 0 0 0 ${i0.x} ${i0.y}Z`
}

const easeOutCubic = (k: number): number => 1 - (1 - k) ** 3

/**
 * Spec §8.4 子午流注時辰輪盤: a 24-hour dial of the twelve two-hour slots. Turn it
 * (drag, tap a slot, or arrow keys) and the slot under the pointer is selected.
 */
export function ZiwuWheel({ selected, onSelect, nowHour, reducedMotion }: ZiwuWheelProps) {
  const { t, pick, lang } = useI18n()
  const [rotation, setRotation] = useState(() => rotationFor(selected, 0))
  const rot = useRef(rotation)
  const tween = useRef(0)
  const drag = useRef<{ last: number; moved: number } | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const show = useCallback((r: number) => {
    rot.current = r
    setRotation(r)
  }, [])

  const turnTo = useCallback(
    (target: number) => {
      cancelAnimationFrame(tween.current)
      const from = rot.current
      if (reducedMotion || from === target) {
        show(target)
        return
      }
      const start = performance.now()
      const step = (now: number): void => {
        const k = Math.min(1, (now - start) / TURN_MS)
        show(from + (target - from) * easeOutCubic(k))
        if (k < 1) tween.current = requestAnimationFrame(step)
      }
      tween.current = requestAnimationFrame(step)
    },
    [reducedMotion, show],
  )

  useEffect(() => {
    if (!drag.current) turnTo(rotationFor(selected, rot.current))
  }, [selected, turnTo])

  useEffect(() => () => cancelAnimationFrame(tween.current), [])

  const angleOf = (e: PointerEvent): number => {
    const box = svgRef.current?.getBoundingClientRect()
    if (!box) return 0
    return pointerAngle(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2))
  }

  const choose = (m: Meridian): void => {
    turnTo(rotationFor(m, rot.current))
    if (m.id !== selected.id) onSelect(m)
  }

  const onDown = (e: PointerEvent<SVGSVGElement>): void => {
    cancelAnimationFrame(tween.current)
    drag.current = { last: angleOf(e), moved: 0 }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onMove = (e: PointerEvent<SVGSVGElement>): void => {
    if (!drag.current) return
    const a = angleOf(e)
    const d = angleDelta(drag.current.last, a)
    drag.current = { last: a, moved: drag.current.moved + Math.abs(d) }
    show(rot.current + d)
  }
  const onUp = (e: PointerEvent<SVGSVGElement>): void => {
    const d = drag.current
    drag.current = null
    if (!d) return
    // a tap picks the slot under the finger; a drag picks the slot it was turned to
    choose(d.moved < TAP_DEGREES ? meridianAtRotation(rot.current - angleOf(e)) : meridianAtRotation(rot.current))
  }

  const onKey = (e: KeyboardEvent<SVGSVGElement>): void => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    choose(neighbour(selected, step))
  }

  const nowAngle = hourToAngle(nowHour) + rotation
  const [handIn, handOut] = [polar(R_HUB + 2, nowAngle), polar(R_OUT + 6, nowAngle)]

  return (
    <svg
      ref={svgRef}
      className="ziwu-wheel"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="slider"
      tabIndex={0}
      aria-label={t('clock.wheel')}
      aria-valuemin={0}
      aria-valuemax={23}
      aria-valuenow={selected.startHour}
      aria-valuetext={`${pick(selected.branch)} ${slotLabel(selected)} ${pick(selected.name)}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      {MERIDIANS.map((m) => {
        const mid = slotCentre(m) + rotation
        const isOn = m.id === selected.id
        const outer = polar((R_OUT + R_MID) / 2, mid)
        const inner = polar((R_MID + R_IN) / 2, mid)
        const hourMark = polar(R_OUT + 11, mid - SLOT_DEGREES / 2)
        return (
          <g key={m.id} className={isOn ? 'ziwu-slot ziwu-slot--on' : 'ziwu-slot'} style={{ color: m.color }}>
            <path d={sectorPath(mid - SLOT_DEGREES / 2, mid + SLOT_DEGREES / 2)} />
            <text x={outer.x} y={outer.y} className={lang === 'en' ? 'ziwu-slot__branch ziwu-slot__branch--hours' : 'ziwu-slot__branch'}>
              {lang === 'en' ? `${m.startHour}–${(m.startHour + 2) % 24}` : m.branch.zh.charAt(0)}
            </text>
            <text x={inner.x} y={inner.y} className="ziwu-slot__organ">
              {lang === 'en' ? m.id : m.organName.zh}
            </text>
            <text x={hourMark.x} y={hourMark.y} className="ziwu-wheel__hour">
              {m.startHour}
            </text>
          </g>
        )
      })}
      <circle cx={C} cy={C} r={R_MID} className="ziwu-wheel__ring" />
      <line x1={handIn.x} y1={handIn.y} x2={handOut.x} y2={handOut.y} className="ziwu-wheel__now" />
      <circle cx={handOut.x} cy={handOut.y} r={4} className="ziwu-wheel__now-dot" />
      <circle cx={C} cy={C} r={R_HUB} className="ziwu-wheel__hub" style={{ stroke: selected.color }} />
      <text x={C} y={C - 8} className={lang === 'en' ? 'ziwu-wheel__hub-branch ziwu-wheel__hub-branch--en' : 'ziwu-wheel__hub-branch'}>
        {pick(selected.branch)}
      </text>
      <text x={C} y={C + 18} className="ziwu-wheel__hub-time">
        {slotLabel(selected)}
      </text>
      <path d={`M${C - 9} 2L${C + 9} 2L${C} 18Z`} className="ziwu-wheel__pointer" />
    </svg>
  )
}
