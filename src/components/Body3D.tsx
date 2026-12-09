import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { auraCentre, channels3D } from '../data/body3d'
import { buildBody, createStage, dotTexture, glassMaterial, v3 } from './three3d'
import type { Routine } from '../engine/types'
import type { PracticeStyle } from '../data/styles'
import { particleColor3D } from '../engine/flowStyle'
import type { FlowHandle } from './FlowLayer'

/** Same colour tones as the flat view's lit channels (.channel-lit--0…3). */
const TONES = ['#f6c453', '#3dd6b0', '#5aa8ff', '#a58cff']
const AURA_MIN = 36
const AURA_MAX = 175
const SCALE = 0.01
const TURN_SPEED = 0.32 // radians per second when turning on its own
const PARTICLES_PER_CHANNEL = 5
const PARTICLE_SIZE = 9 // figure units
const FLOW_SPEED = 0.11 // channel lengths per second

interface Body3DProps {
  routine: Routine
  reducedMotion: boolean
  onPointReached: (id: string) => void
  /** WebGL could not start: the caller shows the flat figure instead. */
  onUnsupported: () => void
  /** 門派 style of the particles (spec §6.1). */
  style?: PracticeStyle
  ref?: Ref<FlowHandle>
}

const easeInOutSine = (x: number): number => -(Math.cos(Math.PI * x) - 1) / 2

interface Scene3D {
  readonly setAura: (radius: number | null) => void
  readonly dispose: () => void
}

function buildScene(canvas: HTMLCanvasElement, routine: Routine, reducedMotion: boolean, style: PracticeStyle): Scene3D {
  const particles: { update: (t: number) => void } = { update: () => {} }
  const stage = createStage(canvas, {
    reducedMotion,
    cameraY: 0.1,
    distance: 12.5,
    fitWidth: 7.2,
    turnSpeed: TURN_SPEED,
    onFrame: (now) => particles.update(now / 1000),
  })

  const root = new Group()
  root.scale.setScalar(SCALE)
  stage.turn.add(root)

  const bodyMat = glassMaterial('#262c52', '#8c9bff')
  root.add(buildBody(bodyMat))

  const curves = channels3D(routine).map((c) => {
    const curve = new CatmullRomCurve3(c.points.map(v3), false, 'centripetal')
    const color = TONES[c.tone]
    const core = new MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: AdditiveBlending, depthWrite: false })
    const halo = new MeshBasicMaterial({ color, transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false })
    root.add(new Mesh(new TubeGeometry(curve, 160, 1.5, 8, false), core))
    root.add(new Mesh(new TubeGeometry(curve, 160, 4.5, 8, false), halo))
    return { curve, color: new Color(color) }
  })

  // particles flowing along every channel: 全脈通透
  const count = curves.length * PARTICLES_PER_CHANNEL
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const tint = new Color()
  curves.forEach(({ color }, ci) => {
    for (let k = 0; k < PARTICLES_PER_CHANNEL; k++) {
      tint.set(particleColor3D(style, `#${color.getHexString()}`, k))
      tint.toArray(colors, (ci * PARTICLES_PER_CHANNEL + k) * 3)
    }
  })
  const particleGeo = new BufferGeometry()
  particleGeo.setAttribute('position', new BufferAttribute(positions, 3))
  particleGeo.setAttribute('color', new BufferAttribute(colors, 3))
  const dot = dotTexture()
  const particleMat = new PointsMaterial({
    size: PARTICLE_SIZE * SCALE, // point size ignores the group's scale, so scale it here
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    ...(dot ? { map: dot } : {}),
  })
  root.add(new Points(particleGeo, particleMat))

  const centre = auraCentre(routine)
  const auraMat = glassMaterial('#3dd6b0', '#f6c453', 0.55)
  auraMat.blending = AdditiveBlending
  const aura = new Mesh(new SphereGeometry(1, 48, 32), auraMat)
  aura.visible = false
  if (centre) aura.position.copy(v3(centre))
  root.add(aura)

  const point = new Vector3()
  particles.update = (t) => {
    curves.forEach(({ curve }, ci) => {
      for (let k = 0; k < PARTICLES_PER_CHANNEL; k++) {
        const u = (((reducedMotion ? 0 : t * FLOW_SPEED) + k / PARTICLES_PER_CHANNEL) % 1 + 1) % 1
        curve.getPointAt(u, point)
        point.toArray(positions, (ci * PARTICLES_PER_CHANNEL + k) * 3)
      }
    })
    particleGeo.attributes.position.needsUpdate = true
  }

  return {
    setAura(radius) {
      aura.visible = radius !== null
      if (radius !== null) aura.scale.setScalar(radius)
    },
    dispose() {
      stage.dispose()
      dot?.dispose()
    },
  }
}

/** Spec §8.2 stage 4: all eight vessels lit on a body you can turn through 360°. */
export default function Body3D({ routine, reducedMotion, onPointReached, onUnsupported, style = 'classic', ref }: Body3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scene3d = useRef<Scene3D | null>(null)
  const lastSegment = useRef(-1)
  const onPoint = useRef(onPointReached)
  const onFail = useRef(onUnsupported)

  useEffect(() => {
    onPoint.current = onPointReached
    onFail.current = onUnsupported
  }, [onPointReached, onUnsupported])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      scene3d.current = buildScene(canvas, routine, reducedMotion, style)
    } catch {
      onFail.current() // no WebGL after all (blocked, lost context, very old device)
      return
    }
    return () => {
      scene3d.current?.dispose()
      scene3d.current = null
    }
  }, [routine, reducedMotion, style])

  useImperativeHandle(ref, () => ({
    render(sample) {
      const { step } = sample.segment
      if (sample.segmentIndex !== lastSegment.current) {
        lastSegment.current = sample.segmentIndex
        onPoint.current(step.points[0])
      }
      if (!step.aura) {
        scene3d.current?.setAura(null)
        return
      }
      const k = easeInOutSine(sample.progress)
      const grow = step.phase === 'exhale' ? 1 - k : k
      scene3d.current?.setAura(AURA_MIN + (AURA_MAX - AURA_MIN) * grow)
    },
  }))

  return <canvas ref={canvasRef} className="body-3d" aria-hidden="true" />
}
