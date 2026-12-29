import * as THREE from 'three'
import type { CameraPose, ViewInfo } from './zones/types'

export const UP = new THREE.Vector3(0, 1, 0)

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const smootherstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * t * (t * (t * 6 - 15) + 10)
}
/** amortissement exponentiel indépendant du framerate */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt))

export const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/**
 * Décale le cadrage : la caméra glisse pour que le sujet apparaisse décalé
 * dans l'image. `shiftX` / `shiftY` sont exprimés en fraction de la demi-largeur
 * / demi-hauteur du cadre au point visé (0.3 → sujet décalé de 15 % de l'écran).
 * shiftX > 0 → sujet à droite ; shiftY > 0 → sujet en haut.
 */
export function framePose(
  pos: THREE.Vector3,
  look: THREE.Vector3,
  fov: number,
  aspect: number,
  shiftX = 0,
  shiftY = 0,
  roll = 0,
): CameraPose {
  const dist = pos.distanceTo(look)
  const forward = look.clone().sub(pos).normalize()
  const right = new THREE.Vector3().crossVectors(forward, UP).normalize()
  const up = new THREE.Vector3().crossVectors(right, forward).normalize()
  const halfH = Math.tan(THREE.MathUtils.degToRad(fov * 0.5)) * dist
  const halfW = halfH * aspect
  // translation latérale de la caméra ET de la cible : le sujet se décale dans l'image
  // sans changer d'orientation (sinon la cible resterait au centre du cadre).
  const dx = -shiftX * halfW
  const dy = -shiftY * halfH
  pos.addScaledVector(right, dx).addScaledVector(up, dy)
  look.addScaledVector(right, dx).addScaledVector(up, dy)
  return { pos, look, fov, roll }
}

export function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  return {
    pos: a.pos.clone().lerp(b.pos, t),
    look: a.look.clone().lerp(b.look, t),
    fov: lerp(a.fov, b.fov, t),
    roll: lerp(a.roll, b.roll, t),
  }
}

/** Échantillonne une courbe ouverte/fermée avec lissage centripète. */
export function sampleCurve(points: THREE.Vector3[], t: number, closed = false): THREE.Vector3 {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal')
  return curve.getPointAt(clamp(t, 0.0001, 0.9999))
}

export interface FramingOptions {
  /** décalage horizontal du sujet à l'écran (fraction de la demi-largeur), desktop */
  shiftX?: number
  /** décalage vertical du sujet à l'écran (fraction de la demi-hauteur), desktop */
  shiftY?: number
  /** facteur d'éloignement de la caméra en mode étroit (< 1 = plus loin) */
  narrowPull?: number
  /** décalage horizontal du sujet en mode étroit */
  narrowShiftX?: number
  /** décalage vertical du sujet en mode étroit (positif = sujet plus haut) */
  narrowShiftY?: number
}

/** Applique le cadrage desktop / mobile cohérent. */
export function frameForView(
  pos: THREE.Vector3,
  look: THREE.Vector3,
  fov: number,
  view: ViewInfo,
  opts: FramingOptions = {},
  roll = 0,
): CameraPose {
  const { shiftX = 0, shiftY = 0, narrowPull = 1.34, narrowShiftX = 0, narrowShiftY = 0.24 } = opts
  const p = pos.clone()
  let sx = shiftX
  let sy = shiftY
  if (view.isNarrow) {
    const offset = p.clone().sub(look)
    p.copy(look).addScaledVector(offset, narrowPull)
    sx = narrowShiftX
    sy = narrowShiftY
  }
  return framePose(p, look.clone(), fov, view.aspect, sx, sy, roll)
}
