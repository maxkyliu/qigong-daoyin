import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry as Geometry,
  type Material,
} from 'three'
import { auraCentre, channels3D, type Vec3 } from '../data/body3d'
import type { Routine } from '../engine/types'
import type { FlowHandle } from './FlowLayer'

/** Same colour tones as the flat view's lit channels (.channel-lit--0…3). */
const TONES = ['#f6c453', '#3dd6b0', '#5aa8ff', '#a58cff']
const AURA_MIN = 36
const AURA_MAX = 175
const SCALE = 0.01
const TURN_SPEED = 0.32 // radians per second when turning on its own
const DRAG_SPEED = 0.012 // radians per pixel
const RESUME_AFTER_MS = 2500
const PARTICLES_PER_CHANNEL = 5
const PARTICLE_SIZE = 9 // figure units
const FLOW_SPEED = 0.11 // channel lengths per second

interface Body3DProps {
  routine: Routine
  reducedMotion: boolean
  onPointReached: (id: string) => void
  /** WebGL could not start: the caller shows the flat figure instead. */
  onUnsupported: () => void
  ref?: Ref<FlowHandle>
}

const v3 = (v: Vec3): Vector3 => new Vector3(v.x, v.y, v.z)
const easeInOutSine = (x: number): number => -(Math.cos(Math.PI * x) - 1) / 2

/** Glass-like shading: faint face-on, brighter at the silhouette edge. */
function glassMaterial(color: string, rim: string, strength = 1): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { base: { value: new Color(color) }, rim: { value: new Color(rim) }, strength: { value: strength } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 base;
      uniform vec3 rim;
      uniform float strength;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float f = pow(1.0 - abs(dot(vNormal, vView)), 2.2);
        gl_FragColor = vec4(mix(base, rim, f), (0.2 + 0.6 * f) * strength);
      }`,
    transparent: true,
    depthWrite: false,
  })
}

function ellipsoid(geo: SphereGeometry, mat: Material, c: Vec3, r: Vec3): Mesh {
  const m = new Mesh(geo, mat)
  m.position.copy(v3(c))
  m.scale.set(r.x, r.y, r.z)
  return m
}

function limb(mat: Material, a: Vec3, b: Vec3, radius: number): Mesh {
  const from = v3(a)
  const dir = v3(b).sub(from)
  const m = new Mesh(new CapsuleGeometry(radius, dir.length(), 6, 14), mat)
  m.position.copy(from.add(dir.clone().multiplyScalar(0.5)))
  m.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()))
  return m
}

/** A stylised body in figure units (y up, centred on the navel height of the flat figures). */
function buildBody(mat: Material): Group {
  const body = new Group()
  const ball = new SphereGeometry(1, 32, 24)
  body.add(ellipsoid(ball, mat, { x: 0, y: 244, z: 4 }, { x: 30, y: 38, z: 33 }))
  body.add(limb(mat, { x: 0, y: 212, z: 0 }, { x: 0, y: 176, z: 0 }, 13))
  body.add(ellipsoid(ball, mat, { x: 0, y: 110, z: 0 }, { x: 48, y: 72, z: 36 }))
  body.add(ellipsoid(ball, mat, { x: 0, y: 25, z: 2 }, { x: 40, y: 55, z: 32 }))
  body.add(ellipsoid(ball, mat, { x: 0, y: -35, z: -2 }, { x: 44, y: 38, z: 33 }))
  ;[1, -1].forEach((s) => {
    body.add(ellipsoid(ball, mat, { x: s * 52, y: 156, z: 0 }, { x: 16, y: 14, z: 16 }))
    body.add(limb(mat, { x: s * 58, y: 158, z: 0 }, { x: s * 79, y: 64, z: 2 }, 11))
    body.add(limb(mat, { x: s * 79, y: 64, z: 2 }, { x: s * 89, y: -22, z: 5 }, 9))
    body.add(ellipsoid(ball, mat, { x: s * 92, y: -48, z: 7 }, { x: 6, y: 24, z: 10 }))
    body.add(limb(mat, { x: s * 26, y: -62, z: 0 }, { x: s * 24, y: -162, z: 2 }, 19))
    body.add(limb(mat, { x: s * 24, y: -162, z: 2 }, { x: s * 21, y: -256, z: -2 }, 12))
    body.add(ellipsoid(ball, mat, { x: s * 24, y: -282, z: 12 }, { x: 11, y: 8, z: 26 }))
  })
  return body
}

/** A soft round dot for the flowing particles. */
function dotTexture(): CanvasTexture | null {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const ctx = c.getContext('2d')
  if (!ctx) return null
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.6)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 32)
  return new CanvasTexture(c)
}

interface Scene3D {
  readonly setAura: (radius: number | null) => void
  readonly dispose: () => void
}

function buildScene(canvas: HTMLCanvasElement, routine: Routine, reducedMotion: boolean): Scene3D {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0.1, 12.5)

  const root = new Group()
  root.scale.setScalar(SCALE)
  scene.add(root)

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
  curves.forEach(({ color }, ci) => {
    for (let k = 0; k < PARTICLES_PER_CHANNEL; k++) color.toArray(colors, (ci * PARTICLES_PER_CHANNEL + k) * 3)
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

  // turning: on its own, or by dragging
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
    // keep the whole figure in view on narrow screens
    camera.position.z = Math.max(12.5, 7.2 / camera.aspect)
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  let frame = 0
  let last = performance.now()
  const point = new Vector3()
  const loop = (now: number): void => {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    const isIdle = dragX === null && now - lastDragAt > RESUME_AFTER_MS
    if (isIdle && !reducedMotion) angle += TURN_SPEED * dt
    root.rotation.y = angle

    const t = now / 1000
    curves.forEach(({ curve }, ci) => {
      for (let k = 0; k < PARTICLES_PER_CHANNEL; k++) {
        const u = (((reducedMotion ? 0 : t * FLOW_SPEED) + k / PARTICLES_PER_CHANNEL) % 1 + 1) % 1
        curve.getPointAt(u, point)
        point.toArray(positions, (ci * PARTICLES_PER_CHANNEL + k) * 3)
      }
    })
    particleGeo.attributes.position.needsUpdate = true
    renderer.render(scene, camera)
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)

  return {
    setAura(radius) {
      aura.visible = radius !== null
      if (radius !== null) aura.scale.setScalar(radius)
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
        if (mesh.geometry) (mesh.geometry as Geometry).dispose()
        const m = mesh.material as Material | Material[] | undefined
        if (Array.isArray(m)) m.forEach((x) => x.dispose())
        else m?.dispose()
      })
      dot?.dispose()
      renderer.dispose()
    },
  }
}

/** Spec §5.2 stage 4: all eight vessels lit on a body you can turn through 360°. */
export default function Body3D({ routine, reducedMotion, onPointReached, onUnsupported, ref }: Body3DProps) {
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
      scene3d.current = buildScene(canvas, routine, reducedMotion)
    } catch {
      onFail.current() // no WebGL after all (blocked, lost context, very old device)
      return
    }
    return () => {
      scene3d.current?.dispose()
      scene3d.current = null
    }
  }, [routine, reducedMotion])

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
