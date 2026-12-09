import { useEffect, useImperativeHandle, useMemo, useRef, type Ref } from 'react'
import { mirrorPoint, pointIn } from '../data/acupoints'
import { pointFractions, smoothPath, swirlOffset, type Point } from '../engine/geometry'
import type { PracticeStyle } from '../data/styles'
import { FLOW_MOTION, helixOffset, particleColor, rippleColor } from '../engine/flowStyle'
import type { BodyView, FlowColor, Routine, RoutineStep, TimelineSample } from '../engine/types'

const PARTICLES = 26
const TRAIL_SPACING = 0.016
const SAMPLES = 240
const RIPPLES = 8
const SWIRL_RADIUS = 10
/** Trail length of the swirl, in turns, whatever the number of circles. */
const SWIRL_TRAIL_TURNS = 0.25
const ORBIT_RADIUS = 15
const AURA_MIN = 36
const AURA_MAX = 175
const MIRROR = 'translate(300 0) scale(-1 1)'

export interface FlowHandle {
  render: (sample: TimelineSample, time: number) => void
}

interface MeasuredPath {
  readonly samples: readonly Point[]
  readonly length: number
  readonly fractions: readonly number[]
}

interface FlowLayerProps {
  routine: Routine
  /** 百會 circles each way. */
  swirlTurns: number
  reducedMotion: boolean
  onPointReached: (id: string) => void
  /** 門派 style of the particles (spec §6.1). */
  style?: PracticeStyle
  ref?: Ref<FlowHandle>
}

const easeInOutSine = (x: number): number => -(Math.cos(Math.PI * x) - 1) / 2

function sampleAt(path: MeasuredPath, f: number): Point {
  const pos = Math.min(1, Math.max(0, f)) * (path.samples.length - 1)
  const i = Math.floor(pos)
  const a = path.samples[i]
  const b = path.samples[Math.min(i + 1, path.samples.length - 1)]
  const k = pos - i
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
}

function measure(el: SVGPathElement, step: RoutineStep, view: BodyView): MeasuredPath | null {
  if (typeof el.getTotalLength !== 'function') return null // jsdom
  const length = el.getTotalLength()
  const samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const p = el.getPointAtLength((i / SAMPLES) * length)
    return { x: p.x, y: p.y }
  })
  const fractions = pointFractions(
    samples,
    step.points.map((id) => pointIn(id, view)),
  )
  return { samples, length, fractions }
}

/** Particles, travelled-path glow and acupoint ripples, all updated imperatively each frame. */
export function FlowLayer({ routine, swirlTurns, reducedMotion, onPointReached, style = 'classic', ref }: FlowLayerProps) {
  const motion = FLOW_MOTION[style]
  const { view } = routine
  const steps = useMemo(() => [routine.prepare, ...routine.cycle, routine.close], [routine])
  const movingSteps = useMemo(() => steps.filter((s) => s.points.length > 1), [steps])
  const pathEls = useRef(new Map<string, SVGPathElement>())
  /** Glow paths per step: one, or two when the step is mirrored. */
  const glowEls = useRef(new Map<string, SVGPathElement[]>())
  const auraEl = useRef<SVGCircleElement | null>(null)
  const measured = useRef(new Map<string, MeasuredPath>())
  const particleEls = useRef<(SVGCircleElement | null)[]>([])
  const rippleEls = useRef<(SVGCircleElement | null)[]>([])
  const rippleNext = useRef(0)
  const lastSegment = useRef(-1)
  const lastHead = useRef(0)
  const onPoint = useRef(onPointReached)

  useEffect(() => {
    onPoint.current = onPointReached
  }, [onPointReached])

  useEffect(() => {
    measured.current = new Map(
      movingSteps.flatMap((s) => {
        const el = pathEls.current.get(s.id)
        const m = el ? measure(el, s, view) : null
        return m ? [[s.id, m] as const] : []
      }),
    )
  }, [movingSteps, view])

  const ripple = (p: Point, color: string): void => {
    const el = rippleEls.current[rippleNext.current % RIPPLES]
    rippleNext.current += 1
    if (!el || typeof el.animate !== 'function') return
    el.setAttribute('cx', String(p.x))
    el.setAttribute('cy', String(p.y))
    el.setAttribute('stroke', color)
    el.animate(
      [
        { transform: 'scale(0.15)', opacity: 0.95 },
        { transform: 'scale(1)', opacity: 0 },
      ],
      { duration: (reducedMotion ? 600 : 1400) * motion.ripple, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    )
  }

  const placeParticles = (positionAt: (i: number) => Point | null, color: FlowColor, isMirrored = false, time = 0): void => {
    particleEls.current.forEach((el, slot) => {
      if (!el) return
      const isMirrorSlot = slot >= PARTICLES
      const i = slot % PARTICLES
      const raw = isMirrorSlot && !isMirrored ? null : positionAt(i)
      const p = raw && isMirrorSlot ? mirrorPoint(raw) : raw
      if (!p) {
        el.setAttribute('opacity', '0')
        return
      }
      const k = i / PARTICLES
      el.setAttribute('cx', p.x.toFixed(1))
      el.setAttribute('cy', p.y.toFixed(1))
      el.setAttribute('r', ((i === 0 ? 4.2 : 3.2 * (1 - k) + 0.6) * motion.size).toFixed(2))
      el.setAttribute('fill', particleColor(style, color, i, time))
      el.setAttribute('opacity', (i === 0 ? 1 : 0.85 * (1 - k)).toFixed(2))
    })
  }

  const showGlow = (stepId: string | null, head: number): void => {
    glowEls.current.forEach((els, id) => {
      const m = measured.current.get(id)
      els.forEach((el) => {
        if (!m || id !== stepId) {
          el.style.opacity = '0'
          return
        }
        el.style.opacity = '1'
        el.style.strokeDasharray = `${m.length}`
        el.style.strokeDashoffset = `${m.length * (1 - head)}`
      })
    })
  }

  const showAura = (radius: number | null): void => {
    const el = auraEl.current
    if (!el) return
    el.setAttribute('r', String(radius ?? 0))
    el.setAttribute('opacity', radius === null ? '0' : '1')
  }

  const rippleAt = (p: Point, color: string, isMirrored: boolean): void => {
    ripple(p, color)
    if (isMirrored && p.x !== 150) ripple(mirrorPoint(p), color)
  }

  useImperativeHandle(ref, () => ({
    render(sample, time) {
      const { step } = sample.segment
      const isNewSegment = sample.segmentIndex !== lastSegment.current
      if (isNewSegment) {
        lastSegment.current = sample.segmentIndex
        lastHead.current = -1
      }
      const path = measured.current.get(step.id)

      if (path) {
        const head = easeInOutSine(sample.progress)
        if (head < lastHead.current) lastHead.current = -1 // replayed: pass the points again
        path.fractions.forEach((f, i) => {
          if (f > lastHead.current && f <= head) {
            rippleAt(sampleAt(path, f), rippleColor(style, step.color, i), step.mirror === true)
            onPoint.current(step.points[i])
          }
        })
        lastHead.current = head
        showGlow(step.id, head)
        showAura(null)
        const jitter = reducedMotion ? 0 : 1
        placeParticles(
          (i) => {
            const f = head - i * TRAIL_SPACING * motion.spacing
            if (f < 0) return null
            const p = sampleAt(path, f)
            const wobble = Math.sin(time * 6 + i * 0.9) * jitter * (i / PARTICLES) * motion.wobble
            const across = helixOffset(style, i, time * jitter)
            if (across === 0) return { x: p.x + wobble, y: p.y + wobble * 0.4 }
            // Wudang: two strands wind round the path, across its direction of travel
            const q = sampleAt(path, f + 0.004)
            const len = Math.hypot(q.x - p.x, q.y - p.y) || 1
            return { x: p.x - ((q.y - p.y) / len) * across, y: p.y + ((q.x - p.x) / len) * across }
          },
          step.color,
          step.mirror === true,
          time,
        )
        return
      }

      const center = pointIn(step.points[0], view)
      showGlow(null, 0)
      if (isNewSegment) {
        ripple(center, rippleColor(style, step.color, sample.segmentIndex))
        onPoint.current(step.points[0])
      }
      if (step.aura) {
        // inhale: the field expands from the Dantian; exhale: it settles back
        const k = easeInOutSine(sample.progress)
        const grow = step.phase === 'exhale' ? 1 - k : k
        const radius = AURA_MIN + (AURA_MAX - AURA_MIN) * grow
        showAura(radius)
        placeParticles((i) => {
          const a = (i / PARTICLES) * Math.PI * 2 + time * (reducedMotion ? 0 : 0.25)
          return { x: center.x + Math.cos(a) * radius * 0.82, y: center.y + Math.sin(a) * radius * 0.82 }
        }, step.color, false, time)
        return
      }
      showAura(null)
      if (step.swirl) {
        placeParticles((i) => {
          const trail = (SWIRL_TRAIL_TURNS / (2 * swirlTurns)) * (i / 14)
          const o = swirlOffset(sample.progress - trail, SWIRL_RADIUS, swirlTurns)
          return i > 14 ? null : { x: center.x + o.x, y: center.y + o.y }
        }, step.color, false, time)
        return
      }
      // stationary focus (prepare / close): a slow, breathing orbit around the point
      placeParticles((i) => {
        if (i % 2 === 1) return null
        const a = time * (reducedMotion ? 0 : 0.6) + (i / PARTICLES) * Math.PI * 2
        const r = ORBIT_RADIUS * (0.75 + 0.25 * Math.sin(time * 1.2))
        return { x: center.x + Math.cos(a) * r, y: center.y + Math.sin(a) * r * 0.6 }
      }, step.color, false, time)
    },
  }))

  const backdrop = routine.backdrop ?? []
  const auraStep = routine.cycle.find((s) => s.aura)
  const aura = auraStep ? pointIn(auraStep.points[0], view) : null

  return (
    <g className="flow-layer">
      {backdrop.map((s, i) => {
        const d = smoothPath(s.points.map((id) => pointIn(id, view)))
        const cls = `channel-lit channel-lit--${i % 4}`
        return (
          <g key={`bd-${s.id}`} filter="url(#soft-glow)">
            <path className={cls} d={d} />
            {s.mirror && <path className={cls} d={d} transform={MIRROR} />}
          </g>
        )
      })}
      {aura && <circle ref={auraEl} className="aura" cx={aura.x} cy={aura.y} r="0" opacity="0" fill="url(#aura-glow)" />}
      {movingSteps.map((s) => {
        const d = smoothPath(s.points.map((id) => pointIn(id, view)))
        const glowRef = (index: number) => (el: SVGPathElement | null) => {
          if (!el) return
          const list = glowEls.current.get(s.id) ?? []
          list[index] = el
          glowEls.current.set(s.id, list)
        }
        return (
          <g key={s.id}>
            <path
              ref={(el) => {
                if (el) pathEls.current.set(s.id, el)
              }}
              className={`channel channel--${s.color}`}
              d={d}
            />
            {s.mirror && <path className={`channel channel--${s.color}`} d={d} transform={MIRROR} />}
            <path ref={glowRef(0)} className={`channel-glow channel-glow--${s.color}`} d={d} filter="url(#soft-glow)" />
            {s.mirror && (
              <path
                ref={glowRef(1)}
                className={`channel-glow channel-glow--${s.color}`}
                d={d}
                transform={MIRROR}
                filter="url(#soft-glow)"
              />
            )}
          </g>
        )
      })}
      {Array.from({ length: RIPPLES }, (_, i) => (
        <circle
          key={`r${i}`}
          ref={(el) => {
            rippleEls.current[i] = el
          }}
          className="ripple"
          r="22"
          opacity="0"
        />
      ))}
      <g filter="url(#soft-glow)">
        {Array.from({ length: PARTICLES * 2 }, (_, i) => (
          <circle
            key={`p${i}`}
            ref={(el) => {
              particleEls.current[i] = el
            }}
            opacity="0"
          />
        ))}
      </g>
    </g>
  )
}
