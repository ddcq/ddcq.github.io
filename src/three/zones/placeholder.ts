import * as THREE from 'three'
import { createHologramMaterial, createOrbitParticles, disposeObject, makeEmissive, makeGlowSprite } from '../materials'
import { clamp, frameForView, smootherstep, V3 } from '../camera'
import type { CameraPose, Quality, UpdateContext, ViewInfo, Zone } from './types'

/** Zone temporaire utilisée pendant le développement (remplacée chapitre par chapitre). */
export function createPlaceholderZone(color: string, quality: Quality): Zone {
  const group = new THREE.Group()
  const ring = new THREE.Mesh(
    new THREE.TorusKnotGeometry(2.2, 0.35, 140, 20),
    createHologramMaterial(color, 0.9, 0.5),
  )
  group.add(ring)
  const glow = makeGlowSprite(color, 12, 0.5)
  group.add(glow)
  const particles = createOrbitParticles({
    count: quality === 'high' ? 500 : 220,
    rMin: 3,
    rMax: 9,
    colorA: color,
    colorB: '#ffffff',
  })
  group.add(particles.points)
  const light = new THREE.PointLight(new THREE.Color(color), 120, 40, 1.6)
  light.position.set(2, 2, 4)
  group.add(light)

  return {
    group,
    palette: { deep: '#050510', a: '#22306e', b: color, c: '#ff4fa3' },
    update(ctx: UpdateContext) {
      ring.rotation.x = ctx.time * 0.2
      ring.rotation.y = ctx.time * 0.3
      particles.uniforms.uTime.value = ctx.time
      glow.lookAt(ctx.cameraPos)
    },
    camera(u: number, view: ViewInfo): CameraPose {
      const t = clamp(u)
      return frameForView(V3(0, 1.2, 13 - t * 2), V3(0, 0, 0), 50, view, {
        shiftX: 2.2,
        narrowShiftY: 2.2,
      })
    },
    dispose: () => disposeObject(group),
  }
}
