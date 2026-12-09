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
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { mirror3D } from '../data/body3d'
import { PARTNER, POINT_ALONG, pointReached, RIPPLE_SHELLS, rippleSpread, trailHead, trailPosition, type GuidedBreath } from '../data/meridianBreath'
import { MERIDIANS, type Meridian } from '../data/meridians'
import { MERIDIAN_PATHS, ORGAN_SHAPES } from '../data/meridians3d'
import { buildBody, createStage, dotTexture, ellipsoid, glassMaterial, v3 } from './three3d'

const SCALE = 0.01
const TURN_SPEED = 0.3
const PARTICLES_PER_SIDE = 7
const PARTICLE_SIZE = 9 // figure units
const FLOW_SPEED = 0.09 // channel lengths per second
/** Organ glass strength: the selected channel's organ, and the rest. */
const ORGAN_LIT = 1.6
const ORGAN_DIM = 0.22

interface Meridians3DProps {
  /** Channels shown by the current group filter. */
  visibleIds: readonly string[]
  selectedId: string
  reducedMotion: boolean
  /** WebGL could not start: the caller shows the channel list on its own. */
  onUnsupported: () => void
  /** Drives the particles from a guided breathing card. */
  ref?: Ref<BreathFlowHandle>
}

interface ChannelMeshes {
  readonly curves: readonly CatmullRomCurve3[]
  readonly core: MeshBasicMaterial
  readonly halo: MeshBasicMaterial
  readonly group: Group
  /** One marker per key point, both sides sharing a material so they light together. */
  readonly points: readonly PointMarker[]
}

interface PointMarker {
  readonly meshes: readonly Mesh[]
  readonly mat: MeshBasicMaterial
}

/** Key-point markers: radius in figure units, and how bright when resting, passed and just reached. */
const POINT_RADIUS = 3.2
const POINT_REST = 0.45
const POINT_PASSED = 0.85
const POINT_NOW_SCALE = 2

interface MeridianScene {
  readonly show: (visibleIds: readonly string[], selectedId: string) => void
  readonly breathe: (b: GuidedBreath | null) => void
  readonly dispose: () => void
}

export interface BreathFlowHandle {
  /** Follow a guided breath, or `null` to go back to the steady flow. */
  readonly breathe: (b: GuidedBreath | null) => void
}

const blend = { transparent: true, blending: AdditiveBlending, depthWrite: false } as const

/** How far a ripple shell grows past the organ, and how bright it starts. */
const RIPPLE_GROWTH = 1.8
const RIPPLE_OPACITY = 0.4

interface Ripple {
  readonly mesh: Mesh
  readonly radius: Vector3
}

/** Hidden shells around every part of an organ, sent outward while a sound is voiced. */
function buildRipples(root: Group, ball: SphereGeometry): Map<string, Ripple[][]> {
  return new Map(
    MERIDIANS.map((m) => {
      const parts = ORGAN_SHAPES[m.organ].flatMap((s) => (s.isPaired ? [s, { ...s, centre: mirror3D(s.centre) }] : [s]))
      const shells = Array.from({ length: RIPPLE_SHELLS }, () => {
        const mat = new MeshBasicMaterial({ color: m.color, opacity: 0, wireframe: true, ...blend })
        return parts.map((s) => {
          const mesh = ellipsoid(ball, mat, s.centre, s.radius)
          mesh.visible = false
          root.add(mesh)
          return { mesh, radius: mesh.scale.clone() }
        })
      })
      return [m.id, shells] as const
    }),
  )
}

function buildPoints(m: Meridian, curves: readonly CatmullRomCurve3[], ball: SphereGeometry, group: Group): PointMarker[] {
  return POINT_ALONG[m.id].map((u) => {
    const mat = new MeshBasicMaterial({ color: '#ffffff', opacity: POINT_REST, ...blend })
    const meshes = curves.map((c) => {
      const mesh = new Mesh(ball, mat)
      c.getPointAt(u, mesh.position)
      mesh.scale.setScalar(POINT_RADIUS)
      group.add(mesh)
      return mesh
    })
    return { meshes, mat }
  })
}

function buildChannel(m: Meridian, ball: SphereGeometry): ChannelMeshes {
  const left = MERIDIAN_PATHS[m.id].map(v3)
  const curves = [left, MERIDIAN_PATHS[m.id].map(mirror3D).map(v3)].map(
    (pts) => new CatmullRomCurve3(pts, false, 'centripetal'),
  )
  const core = new MeshBasicMaterial({ color: m.color, opacity: 0.9, ...blend })
  const halo = new MeshBasicMaterial({ color: m.color, opacity: 0.12, ...blend })
  const group = new Group()
  curves.forEach((c) => {
    group.add(new Mesh(new TubeGeometry(c, 140, 1.3, 6, false), core))
    group.add(new Mesh(new TubeGeometry(c, 140, 4, 6, false), halo))
  })
  const points = buildPoints(m, curves, ball, group)
  return { curves, core, halo, group, points }
}

function buildOrgans(root: Group): Map<string, ShaderMaterial> {
  const ball = new SphereGeometry(1, 28, 20)
  return new Map(
    MERIDIANS.map((m) => {
      const mat = glassMaterial(m.color, '#ffffff', ORGAN_DIM)
      mat.blending = AdditiveBlending
      ORGAN_SHAPES[m.organ].forEach((s) => {
        root.add(ellipsoid(ball, mat, s.centre, s.radius))
        if (s.isPaired) root.add(ellipsoid(ball, mat, mirror3D(s.centre), s.radius))
      })
      return [m.id, mat] as const
    }),
  )
}

function buildScene(canvas: HTMLCanvasElement, reducedMotion: boolean): MeridianScene {
  const flow = { curves: [] as readonly CatmullRomCurve3[], update: (_t: number) => {} }
  const stage = createStage(canvas, {
    reducedMotion,
    cameraY: 0.1,
    distance: 12.5,
    fitWidth: 7.2,
    turnSpeed: TURN_SPEED,
    onFrame: (now) => flow.update(now / 1000),
  })
  const root = new Group()
  root.scale.setScalar(SCALE)
  stage.turn.add(root)
  root.add(buildBody(glassMaterial('#262c52', '#8c9bff', 0.8)))

  const organs = buildOrgans(root)
  const ripples = buildRipples(root, new SphereGeometry(1, 18, 12))
  let shownRipples: Ripple[][] = []
  const pointBall = new SphereGeometry(1, 12, 8)
  const channels = new Map<string, ChannelMeshes>(MERIDIANS.map((m) => [m.id, buildChannel(m, pointBall)]))
  channels.forEach((c) => root.add(c.group))

  // particles flowing along the selected channel, both sides
  const count = PARTICLES_PER_SIDE * 2
  const positions = new Float32Array(count * 3)
  const particleGeo = new BufferGeometry()
  particleGeo.setAttribute('position', new BufferAttribute(positions, 3))
  const dot = dotTexture()
  const particleMat = new PointsMaterial({
    size: PARTICLE_SIZE * SCALE, // point size ignores the group's scale, so scale it here
    ...blend,
    ...(dot ? { map: dot } : {}),
  })
  root.add(new Points(particleGeo, particleMat))

  const point = new Vector3()
  let guided: GuidedBreath | null = null
  let selectedOrgan: ShaderMaterial | undefined
  let shown = { visibleIds: [] as readonly string[], selectedId: '' }
  let ridden = ''

  /** Light the key points the trail has reached on `id`; the newest one glows larger. */
  const lightPoints = (id: string, head: number): void => {
    const reached = pointReached(id as Meridian['id'], head)
    channels.get(id)?.points.forEach((p, i) => {
      p.mat.opacity = i <= reached ? POINT_PASSED + (i === reached ? 0.15 : 0) : POINT_REST * 0.6
      p.meshes.forEach((mesh) => mesh.scale.setScalar(POINT_RADIUS * (i === reached ? POINT_NOW_SCALE : 1)))
    })
  }
  const restPoints = (id: string): void =>
    channels.get(id)?.points.forEach((p) => {
      p.mat.opacity = POINT_REST
      p.meshes.forEach((mesh) => mesh.scale.setScalar(POINT_RADIUS))
    })

  /** Switch the trail onto the channel this breath rides (表裡 loop), keeping both channels bright. */
  const ride = (id: string): void => {
    if (id === ridden) return
    ridden = id
    const c = channels.get(id)
    if (!c) return
    flow.curves = c.curves
    particleMat.color = new Color(MERIDIANS.find((m) => m.id === id)?.color ?? '#ffffff')
    const pair = [shown.selectedId, PARTNER[shown.selectedId as Meridian['id']]]
    channels.forEach((ch, chId) => {
      const isPair = pair.includes(chId)
      ch.group.visible = isPair || shown.visibleIds.includes(chId)
      ch.core.opacity = chId === id ? 0.95 : isPair ? 0.55 : 0.08
      ch.halo.opacity = chId === id ? 0.22 : isPair ? 0.08 : 0.01
      ch.points.forEach((p) => p.meshes.forEach((mesh) => (mesh.visible = isPair)))
    })
    organs.forEach((mat, organId) => {
      mat.uniforms.strength.value = organId === id ? ORGAN_LIT : pair.includes(organId) ? ORGAN_LIT * 0.5 : ORGAN_DIM
    })
    selectedOrgan = organs.get(id)
    restPoints(pair[0])
    restPoints(pair[1])
  }
  flow.update = (t) => {
    flow.curves.forEach((curve, side) => {
      for (let k = 0; k < PARTICLES_PER_SIDE; k++) {
        const u = guided ? trailPosition(guided, k) : ((reducedMotion ? 0 : t * FLOW_SPEED) + k / PARTICLES_PER_SIDE) % 1
        curve.getPointAt(u, point)
        point.toArray(positions, (side * PARTICLES_PER_SIDE + k) * 3)
      }
    })
    particleGeo.attributes.position.needsUpdate = true
  }

  return {
    show(visibleIds, selectedId) {
      shown = { visibleIds, selectedId }
      ridden = ''
      channels.forEach((c, id) => {
        const isOn = id === selectedId
        c.group.visible = isOn || visibleIds.includes(id)
        c.core.opacity = isOn ? 0.95 : 0.16
        c.halo.opacity = isOn ? 0.22 : 0.02
        c.points.forEach((p) => p.meshes.forEach((mesh) => (mesh.visible = isOn)))
      })
      restPoints(selectedId)
      organs.forEach((mat, id) => {
        mat.uniforms.strength.value = id === selectedId ? ORGAN_LIT : ORGAN_DIM
      })
      const selected = channels.get(selectedId)
      flow.curves = selected?.curves ?? []
      selectedOrgan = organs.get(selectedId)
      shownRipples.flat().forEach((r) => (r.mesh.visible = false))
      shownRipples = ripples.get(selectedId) ?? []
      particleMat.color = new Color(MERIDIANS.find((m) => m.id === selectedId)?.color ?? '#ffffff')
    },
    breathe(b) {
      if (!b && guided?.channelId) this.show(shown.visibleIds, shown.selectedId) // back to the steady flow
      guided = b
      if (b?.channelId) {
        ride(b.channelId)
        lightPoints(b.channelId, trailHead(b.progress))
      }
      // the organ swells a little with each inhale and settles on the exhale
      const swell = b ? (b.phase === 'inhale' ? b.progress : 1 - b.progress) : 0
      if (selectedOrgan) selectedOrgan.uniforms.strength.value = ORGAN_LIT * (1 + 0.5 * swell)
      // on a one-way card the light fades as it gathers; in the 表裡 loop it travels on every breath
      particleMat.opacity = b && !b.channelId && b.phase !== b.travel ? 1 - 0.7 * b.progress : 1
      const sounding = b?.ripple !== undefined && b.phase === 'exhale'
      shownRipples.forEach((shell, i) => {
        const spread = sounding ? rippleSpread(b.progress, i) : 0
        shell.forEach((r) => {
          r.mesh.visible = sounding
          r.mesh.scale.copy(r.radius).multiplyScalar(1 + RIPPLE_GROWTH * spread)
          ;(r.mesh.material as MeshBasicMaterial).opacity = sounding ? RIPPLE_OPACITY * (1 - spread) * (0.25 + 0.75 * (b.ripple ?? 0)) : 0
        })
      })
    },
    dispose() {
      stage.dispose()
      dot?.dispose()
    },
  }
}

/** Spec §8.4: the twelve channels on a body you can turn; the selected channel's organ lights in its colour. */
export default function Meridians3D({ visibleIds, selectedId, reducedMotion, onUnsupported, ref }: Meridians3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<MeridianScene | null>(null)
  const onFail = useRef(onUnsupported)
  const shown = useRef({ visibleIds, selectedId })

  useEffect(() => {
    onFail.current = onUnsupported
    shown.current = { visibleIds, selectedId }
  }, [onUnsupported, visibleIds, selectedId])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    try {
      sceneRef.current = buildScene(canvas, reducedMotion)
    } catch {
      onFail.current() // no WebGL after all (blocked, lost context, very old device)
      return
    }
    sceneRef.current.show(shown.current.visibleIds, shown.current.selectedId)
    return () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [reducedMotion])

  useEffect(() => {
    sceneRef.current?.show(visibleIds, selectedId)
  }, [visibleIds, selectedId])

  useImperativeHandle(ref, () => ({ breathe: (b) => sceneRef.current?.breathe(b) }), [])

  return <canvas ref={canvasRef} className="meridians-3d" aria-hidden="true" />
}
