import {
  CapsuleGeometry,
  Color,
  Mesh,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Material,
} from 'three'
import type { Vec3 } from '../data/body3d'

/** Shared pieces of the 3D views (八脈四 body, 六脈 arm). */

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

