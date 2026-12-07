import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three'
import { armPoint3D } from '../data/arm3d'
import { armPath, SWORDS, type Sword } from '../data/liumai'
import { ellipsoid, glassMaterial, limb, v3 } from './three3d'

const SCALE = 0.01
/** Turn about the arm rather than the body's midline, so the arm stays in view. */
const PIVOT_X = 90
const TURN_SPEED = 0.3
const DRAG_SPEED = 0.012
const RESUME_AFTER_MS = 2500
const RAY_LENGTH = 46

interface Arm3DProps {
  selectedId: string
  reducedMotion: boolean
  onUnsupported: () => void
}

/**
 * Half-widths of the flat arm figure's torso outline, top to bottom, as [half-width, height]
 * (height = 330 − the flat figure's y): neck base, sloping shoulders, chest, waist, hips.
 */
const TORSO_PROFILE: readonly (readonly [number, number])[] = [
  [0, 193],
  [14, 192],
  [32, 190],
  [56, 186],
  [78, 180],
  [92, 172],
  [97, 162], // shoulder
  [96, 146],
  [91, 122], // armpit
  [88, 92], // chest
  [82, 54],
  [74, 18],
  [70, -6], // waist
  [73, -34],
  [80, -62], // hips
  [80, -82],
  [72, -98],
  [52, -108],
  [0, -112],
]
/** Front-to-back depth as a share of width, by height: fuller at the chest and hips, flatter at the waist. */
const TORSO_DEPTH: readonly (readonly [number, number])[] = [
  [193, 0.6],
  [162, 0.42],
  [92, 0.5],
  [-6, 0.42],
  [-62, 0.48],
  [-112, 0.42],
]

/** Depth share at a height, interpolated between TORSO_DEPTH stops. */
function depthAt(y: number): number {
  const i = TORSO_DEPTH.findIndex(([h]) => h <= y)
  if (i <= 0) return TORSO_DEPTH[Math.max(i, 0)][1]
  const [h0, d0] = TORSO_DEPTH[i - 1]
  const [h1, d1] = TORSO_DEPTH[i]
  return d0 + ((y - h0) / (h1 - h0)) * (d1 - d0)
}

/** The torso turned from its outline, then flattened front-to-back to an oval cross-section. */
function buildTorso(mat: Material): Mesh {
  const geo = new LatheGeometry(
    TORSO_PROFILE.map(([r, y]) => new Vector2(r, y)),
    56,
  )
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) * depthAt(pos.getY(i)))
  geo.computeVertexNormals()
  return new Mesh(geo, mat)
}

/** Head, chest and the left arm hanging palm-forward, in the arm figure's units (y up). */
function buildArm(mat: Material): Group {
  const g = new Group()
  const ball = new SphereGeometry(1, 32, 24)
  g.add(ellipsoid(ball, mat, { x: 0, y: 260, z: 2 }, { x: 32, y: 40, z: 34 }))
  g.add(limb(mat, { x: 0, y: 226, z: 0 }, { x: 0, y: 188, z: 0 }, 12))
  g.add(buildTorso(mat))
  g.add(ellipsoid(ball, mat, { x: 105, y: 158, z: 0 }, { x: 17, y: 15, z: 17 }))
  g.add(limb(mat, { x: 105, y: 162, z: 0 }, { x: 135, y: 0, z: 0 }, 15))
  g.add(limb(mat, { x: 135, y: 0, z: 0 }, { x: 161, y: -140, z: 0 }, 12))
  g.add(ellipsoid(ball, mat, { x: 164, y: -182, z: 0 }, { x: 22, y: 30, z: 7 }))
  // fingers, little to index, then the thumb
  g.add(limb(mat, { x: 143, y: -208, z: 0 }, { x: 138, y: -258, z: 0 }, 6))
  g.add(limb(mat, { x: 155, y: -212, z: 0 }, { x: 153, y: -276, z: 0 }, 6.5))
  g.add(limb(mat, { x: 167, y: -214, z: 0 }, { x: 168, y: -288, z: 0 }, 7))
  g.add(limb(mat, { x: 180, y: -211, z: 0 }, { x: 187, y: -273, z: 0 }, 6.5))
  g.add(limb(mat, { x: 180, y: -154, z: 0 }, { x: 208, y: -218, z: 0 }, 7))
  return g
}

interface ChannelMeshes {
  readonly core: MeshBasicMaterial
  readonly halo: MeshBasicMaterial
  readonly keys: Group
  readonly ray: Mesh
}

/** A beam leaving the fingertip in the direction the arm path arrives. */
function fingertipRay(sword: Sword, mat: Material): Mesh {
  const path = armPath(sword)
  const tip = v3(armPoint3D(path[path.length - 1]))
  const dir = tip.clone().sub(v3(armPoint3D(path[path.length - 2]))).normalize()
  const ray = new Mesh(new CylinderGeometry(1.6, 1.6, RAY_LENGTH, 8), mat)
  ray.position.copy(tip.clone().add(dir.clone().multiplyScalar(RAY_LENGTH / 2)))
  ray.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir))
  return ray
}

function buildChannel(sword: Sword, root: Group): ChannelMeshes {
  const curve = new CatmullRomCurve3(sword.pathway.map((id) => v3(armPoint3D(id))), false, 'centripetal')
  const blend = { transparent: true, blending: AdditiveBlending, depthWrite: false } as const
  const core = new MeshBasicMaterial({ color: sword.color, ...blend })
  const halo = new MeshBasicMaterial({ color: sword.color, ...blend })
  root.add(new Mesh(new TubeGeometry(curve, 140, 1.4, 8, false), core))
  root.add(new Mesh(new TubeGeometry(curve, 140, 4, 8, false), halo))
  const keys = new Group()
  const dot = new SphereGeometry(3, 12, 8)
  sword.keyPoints.forEach((id) => {
    const m = new Mesh(dot, core)
    m.position.copy(v3(armPoint3D(id)))
    keys.add(m)
  })
  root.add(keys)
  const ray = fingertipRay(sword, core)
  root.add(ray)
  return { core, halo, keys, ray }
}

interface ArmScene {
  readonly select: (swordId: string) => void
  readonly dispose: () => void
}

function buildScene(canvas: HTMLCanvasElement, reducedMotion: boolean): ArmScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, -0.1, 12)

  const turn = new Group()
  scene.add(turn)
  const root = new Group()
  root.scale.setScalar(SCALE)
  root.position.x = -PIVOT_X * SCALE
  turn.add(root)
  root.add(buildArm(glassMaterial('#262c52', '#8c9bff')))
  const channels = new Map(SWORDS.map((s) => [s.id, buildChannel(s, root)]))

  let angle = 0
  let lastDragAt = -Infinity
  let dragX: number | null = null
  const onDown = (e: PointerEvent): void => {
    dragX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent): void => {
    if (dragX === null) return
    angle += (e.clientX - dragX) * DRAG_SPEED
    dragX = e.clientX
    lastDragAt = performance.now()
  }
  const onUp = (): void => {
    dragX = null
    lastDragAt = performance.now()
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)

  const resize = (): void => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.position.z = Math.max(12, 7 / camera.aspect)
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  let frame = 0
  let last = performance.now()
  const loop = (now: number): void => {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!reducedMotion && dragX === null && now - lastDragAt > RESUME_AFTER_MS) angle += TURN_SPEED * dt
    turn.rotation.y = angle
    renderer.render(scene, camera)
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)

  return {
    select(swordId) {
      channels.forEach((c, id) => {
        const isOn = id === swordId
        c.core.opacity = isOn ? 0.95 : 0.18
        c.halo.opacity = isOn ? 0.2 : 0.03
        c.keys.visible = isOn
        c.ray.visible = isOn
      })
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      scene.traverse((o) => {
        const mesh = o as Mesh
        if (mesh.geometry) (mesh.geometry as BufferGeometry).dispose()
        const m = mesh.material as Material | Material[] | undefined
        if (Array.isArray(m)) m.forEach((x) => x.dispose())
        else m?.dispose()
      })
      renderer.dispose()
    },
  }
}

/** Spec §5.3: the arm and hand in 3D; the selected channel glows, yin on the palm side, yang on the back. */
export default function Arm3D({ selectedId, reducedMotion, onUnsupported }: Arm3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const armScene = useRef<ArmScene | null>(null)
  const onFail = useRef(onUnsupported)

  useEffect(() => {
    onFail.current = onUnsupported
  }, [onUnsupported])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      armScene.current = buildScene(canvas, reducedMotion)
    } catch {
      onFail.current()
      return
    }
    return () => {
      armScene.current?.dispose()
      armScene.current = null
    }
  }, [reducedMotion])

  useEffect(() => {
    armScene.current?.select(selectedId)
  }, [selectedId, reducedMotion])

  return <canvas ref={canvasRef} className="arm-3d" aria-hidden="true" />
}
