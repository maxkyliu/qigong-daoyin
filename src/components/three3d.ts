import {
  CanvasTexture,
  CapsuleGeometry,
  Color,
  Group,
  Mesh,
  PerspectiveCamera,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three'
import type { Vec3 } from '../data/body3d'

/** Shared pieces of the 3D views (八脈四 body, 六脈 arm, 十二正經 body). */

export const v3 = (v: Vec3): Vector3 => new Vector3(v.x, v.y, v.z)

/** Glass-like shading: faint face-on, brighter at the silhouette edge. */
export function glassMaterial(color: string, rim: string, strength = 1): ShaderMaterial {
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

export function ellipsoid(geo: SphereGeometry, mat: Material, c: Vec3, r: Vec3): Mesh {
  const m = new Mesh(geo, mat)
  m.position.copy(v3(c))
  m.scale.set(r.x, r.y, r.z)
  return m
}

export function limb(mat: Material, a: Vec3, b: Vec3, radius: number): Mesh {
  const from = v3(a)
  const dir = v3(b).sub(from)
  const m = new Mesh(new CapsuleGeometry(radius, dir.length(), 6, 14), mat)
  m.position.copy(from.add(dir.clone().multiplyScalar(0.5)))
  m.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()))
  return m
}


/** A stylised body in figure units (y up, centred on the navel height of the flat figures). */
export function buildBody(mat: Material): Group {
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

/** A soft round dot for flowing particles; null where the canvas has no 2D context. */
export function dotTexture(): CanvasTexture | null {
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

const DRAG_SPEED = 0.012 // radians per pixel
const RESUME_AFTER_MS = 2500

export interface StageOptions {
  readonly reducedMotion: boolean
  /** Camera height and nearest distance, in scene units. */
  readonly cameraY: number
  readonly distance: number
  /** Width to keep in view on narrow screens: the camera backs off to fitWidth / aspect. */
  readonly fitWidth: number
  /** Radians per second when turning on its own. */
  readonly turnSpeed: number
  /** Called every frame before rendering, with the time in ms and the step in seconds. */
  readonly onFrame?: (now: number, dt: number) => void
}

export interface Stage {
  readonly scene: Scene
  /** Everything added here turns about the vertical axis: on its own, or by dragging. */
  readonly turn: Group
  readonly dispose: () => void
}

/** Renderer, camera, drag-to-turn turntable, resize and render loop for a 3D view. */
export function createStage(canvas: HTMLCanvasElement, opts: StageOptions): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, opts.cameraY, opts.distance)
  const turn = new Group()
  scene.add(turn)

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
    camera.position.z = Math.max(opts.distance, opts.fitWidth / camera.aspect)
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
    const isIdle = dragX === null && now - lastDragAt > RESUME_AFTER_MS
    if (isIdle && !opts.reducedMotion) angle += opts.turnSpeed * dt
    turn.rotation.y = angle
    opts.onFrame?.(now, dt)
    renderer.render(scene, camera)
    frame = requestAnimationFrame(loop)
  }
  frame = requestAnimationFrame(loop)

  return {
    scene,
    turn,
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
