import * as THREE from 'three'

export type Quality = 'high' | 'low'

export interface ViewInfo {
  width: number
  height: number
  aspect: number
  isNarrow: boolean
}

export interface CameraPose {
  pos: THREE.Vector3
  look: THREE.Vector3
  fov: number
  roll: number
}

export interface UpdateContext {
  time: number
  dt: number
  /** progression locale du chapitre (0 → 1) */
  u: number
  pointer: THREE.Vector2
  cameraPos: THREE.Vector3
  quality: Quality
  view: ViewInfo
}

export interface ZonePalette {
  deep: string
  a: string
  b: string
  c: string
}

export interface Zone {
  group: THREE.Group
  palette: ZonePalette
  update(ctx: UpdateContext): void
  camera(u: number, view: ViewInfo): CameraPose
  dispose(): void
}
