import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  Euler,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three'
import { VERTEBRAE } from '../data/yijinjing'
import type { VertebraPose } from '../lib/spinePose'
import { createStage, ellipsoid, glassMaterial } from './three3d'

const SCALE = 0.01
const TURN_SPEED = 0.25
/** Start three-quarters round, so bows and turns both read before anyone drags. */
const START_ANGLE = -Math.PI / 4
/** Rest curve of the spine from the base of the skull to the sacrum (figure units, y up, +z front). */
const SPINE_CURVE = [
  new Vector3(0, 205, -24), // C1, just below 玉枕
  new Vector3(0, 158, -30), // C7, 大椎
  new Vector3(0, 100, -38), // mid-back, the thoracic curve
  new Vector3(0, 48, -32), // T12
  new Vector3(0, 18, -22), // L3, near 命門
  new Vector3(0, -5, -25), // L5
]
/** Midway between the bottom of the pelvis and the top of the skull. */
const SPINE_CENTRE_Y = 118
const COOL = new Color('#5f6fd6')
const WARM = new Color('#ffd27a')

export interface SpineHandle {
  /** Pose and light the vertebrae, top (C1) to bottom (L5). */
  readonly pose: (poses: readonly VertebraPose[]) => void
}

interface Spine3DProps {
  reducedMotion: boolean
  onUnsupported: () => void
  ref?: Ref<SpineHandle>
}

interface SpineScene extends SpineHandle {
  readonly dispose: () => void
}

/** Rest centres of the 24 vertebrae, evenly along the curve. */
function restCentres(): Vector3[] {
  const curve = new CatmullRomCurve3(SPINE_CURVE, false, 'centripetal')
  return VERTEBRAE.map((_, i) => curve.getPointAt(i / (VERTEBRAE.length - 1)))
}

const blend = { transparent: true, blending: AdditiveBlending, depthWrite: false } as const

function buildScene(canvas: HTMLCanvasElement, reducedMotion: boolean): SpineScene {
  const stage = createStage(canvas, { reducedMotion, cameraY: 0.1, distance: 6.4, fitWidth: 2.6, turnSpeed: TURN_SPEED })
  const root = new Group()
  root.rotation.y = START_ANGLE
  root.scale.setScalar(SCALE)
  root.position.y = -SPINE_CENTRE_Y * SCALE
  stage.turn.add(root)

  const rest = restCentres()
  const bodyGeo = new CylinderGeometry(7.5, 7.5, 5.2, 20)
  const processGeo = new BoxGeometry(2.4, 2.6, 9)
  processGeo.translate(0, 0, -8) // the spinous process points backwards, so a turn shows
  const vertebrae = rest.map((p, i) => {
    const mat = new MeshBasicMaterial({ color: COOL, opacity: 0.85, ...blend })
    const g = new Group()
    g.add(new Mesh(bodyGeo, mat), new Mesh(processGeo, mat))
    g.position.copy(p)
    // neck bones are smaller than the lower back's
    g.scale.setScalar(0.62 + (0.5 * i) / (VERTEBRAE.length - 1))
    root.add(g)
    return { g, mat }
  })

  // the ligament running down the column, brightening as it stretches
  const ligamentGeo = new BufferGeometry()
  const ligamentPos = new Float32Array(rest.length * 3)
  ligamentGeo.setAttribute('position', new BufferAttribute(ligamentPos, 3))
  const ligamentMat = new LineBasicMaterial({ color: WARM, opacity: 0.35, ...blend })
  root.add(new Line(ligamentGeo, ligamentMat))

  const glass = glassMaterial('#262c52', '#8c9bff', 0.8)
  const ball = new SphereGeometry(1, 28, 20)
  const skull = ellipsoid(ball, glass, { x: 0, y: 0, z: 0 }, { x: 34, y: 40, z: 38 })
  root.add(skull)
  const pelvis = ellipsoid(ball, glass, { x: 0, y: -30, z: -8 }, { x: 44, y: 22, z: 26 })
  root.add(pelvis)

  const q = new Quaternion()
  const step = new Quaternion()
  const euler = new Euler()
  const seg = new Vector3()
  const pos = new Vector3()
  const lit = new Color()
  const SKULL_OFFSET = new Vector3(0, 42, 22)

  const pose = (poses: readonly VertebraPose[]): void => {
    // build up from L5, which sits fixed on the pelvis: each joint turns everything above it
    q.identity()
    pos.copy(rest[rest.length - 1])
    for (let i = rest.length - 1; i >= 0; i--) {
      const p = poses[i]
      euler.set(p.bow, p.twist, -p.side, 'YXZ')
      q.multiply(step.setFromEuler(euler))
      if (i < rest.length - 1) {
        seg.subVectors(rest[i], rest[i + 1]).applyQuaternion(q).multiplyScalar(poses[i + 1].stretch)
        pos.add(seg)
      }
      const v = vertebrae[i]
      v.g.position.copy(pos)
      v.g.quaternion.copy(q)
      v.mat.color.copy(lit.copy(COOL).lerp(WARM, p.glow))
      pos.toArray(ligamentPos, i * 3)
    }
    skull.position.copy(pos).add(seg.copy(SKULL_OFFSET).applyQuaternion(q))
    skull.quaternion.copy(q)
    ligamentGeo.attributes.position.needsUpdate = true
    const mean = poses.reduce((s, p) => s + p.glow, 0) / poses.length
    ligamentMat.opacity = 0.25 + 0.6 * mean
  }

  pose(VERTEBRAE.map(() => ({ bow: 0, side: 0, twist: 0, stretch: 1, glow: 0.25 })))
  return { pose, dispose: stage.dispose }
}

/** Spec §6.2: the 24 movable vertebrae, bending, turning and lighting up with each 易筋經 move. */
export default function Spine3D({ reducedMotion, onUnsupported, ref }: Spine3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<SpineScene | null>(null)
  const onFail = useRef(onUnsupported)

  useEffect(() => {
    onFail.current = onUnsupported
  }, [onUnsupported])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      sceneRef.current = buildScene(canvas, reducedMotion)
    } catch {
      onFail.current() // no WebGL after all
      return
    }
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [reducedMotion])

  useImperativeHandle(ref, () => ({ pose: (p) => sceneRef.current?.pose(p) }), [])

  return <canvas ref={canvasRef} className="spine-3d" aria-hidden="true" />
}
