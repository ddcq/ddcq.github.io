import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {
  createAdditiveRing,
  createEnergyCoreMaterial,
  createOrbitParticles,
  disposeObject,
  makeEmissive,
  makeGlowSprite,
  makeMetal,
} from '../materials'
import { clamp, frameForView, lerp, sampleCurve, smootherstep, smoothstep, V3 } from '../camera'
import { rng } from '../textures'
import type { CameraPose, Quality, UpdateContext, ViewInfo, Zone } from './types'
import { createInstrumentRing, edgeLines, glowLine } from './util'

const POSTURES = [
  { color: '#46e6ff', orbit: 5.5, tilt: 0.5, phase: 0.4, y: 0.5, speed: 0.42, kind: 'explorer' as const },
  { color: '#ff6bb5', orbit: 6.3, tilt: -0.62, phase: 2.6, y: -0.3, speed: -0.34, kind: 'builder' as const },
  { color: '#ffc857', orbit: 4.9, tilt: 1.05, phase: 4.6, y: 0.8, speed: 0.5, kind: 'improver' as const },
]

const TIMELINE_COLORS = ['#46e6ff', '#6fb7ff', '#8a9bff', '#a47cff', '#bf6bff', '#e05fe8', '#ff5fa2', '#ff9a5c', '#ffc857']

function createSatellite(kind: 'explorer' | 'builder' | 'improver', color: string) {
  const g = new THREE.Group()
  if (kind === 'explorer') {
    const geo = new THREE.OctahedronGeometry(0.72, 0)
    const mesh = new THREE.Mesh(geo, makeMetal(0x1d3f60, 0.22, 0.9))
    g.add(mesh, edgeLines(geo, color, 0.95))
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), makeEmissive(color, 1.8)))
  } else if (kind === 'builder') {
    const geo = new THREE.TorusKnotGeometry(0.44, 0.15, 72, 10)
    const mesh = new THREE.Mesh(geo, makeMetal(0x4a2148, 0.26, 0.9))
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(1.7),
      wireframe: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const wire = new THREE.Mesh(geo, wireMat)
    wire.scale.setScalar(1.04)
    g.add(mesh, wire)
  } else {
    const geo = new RoundedBoxGeometry(0.82, 0.82, 0.82, 3, 0.12)
    const mesh = new THREE.Mesh(geo, makeMetal(0x5a4318, 0.24, 0.92))
    g.add(mesh, edgeLines(geo, color, 0.95))
  }
  const glow = makeGlowSprite(color, 2.6, 0.5, 2.6)
  g.add(glow)
  return { group: g, glow }
}

export function createCreatorZone(quality: Quality): Zone {
  const group = new THREE.Group()
  const high = quality === 'high'
  const rand = rng(202)

  /* ── Lumières ── */
  const keyLight = new THREE.PointLight(0x9a6bff, 150, 60, 1.7)
  keyLight.position.set(4.5, 4, 7)
  const rimLight = new THREE.PointLight(0xff5fa2, 95, 50, 1.8)
  rimLight.position.set(-5.5, -2.5, 4)
  const fillLight = new THREE.PointLight(0x46b8ff, 45, 50, 1.8)
  fillLight.position.set(0.5, 1, 12)
  group.add(keyLight, rimLight, fillLight, new THREE.AmbientLight(0x2a1e5c, 0.65))

  /* ── Cristal central ── */
  const coreMat = createEnergyCoreMaterial({
    core: '#fff2ff',
    mid: '#c79bff',
    edge: '#4b23c9',
    amp: 0.2,
  })
  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, high ? 2 : 1), coreMat)
  group.add(coreMesh)

  const innerMat = createEnergyCoreMaterial({
    core: '#ffffff',
    mid: '#ffe0fb',
    edge: '#ff4fa3',
    amp: 0.08,
  })
  const innerMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), innerMat)
  group.add(innerMesh)

  const coreGlow = makeGlowSprite('#a97bff', 9.5, 0.4, 2.6)
  const coreGlowWarm = makeGlowSprite('#ff4fa3', 5.5, 0.28, 2.8)
  group.add(coreGlow, coreGlowWarm)

  /* ── Sphère armillaire ── */
  const rings: Array<{ obj: THREE.Group; tx: number; tz: number; speed: number; phase: number }> = []
  const ringDefs = [
    { r: 3.25, color: '#b388ff', tx: 1.1, tz: 0.3, speed: 0.16, ticks: 14 },
    { r: 4.05, color: '#ff4fa3', tx: -0.85, tz: 0.85, speed: -0.12, ticks: 20 },
    { r: 4.85, color: '#46e6ff', tx: 0.42, tz: -0.5, speed: 0.09, ticks: 26 },
  ]
  ringDefs.forEach((def, i) => {
    const rig = new THREE.Group()
    const ring = createInstrumentRing(def.r, def.color, def.ticks)
    const halo = createAdditiveRing(def.r, 0.022, def.color, 0.7, 1.9)
    ring.add(halo)
    rig.add(ring)
    rig.rotation.set(def.tx, 0, def.tz)
    group.add(rig)
    rings.push({ obj: rig, tx: def.tx, tz: def.tz, speed: def.speed, phase: i * 2.1 })
  })

  /* ── Trois satellites (les postures) ── */
  const satellites = POSTURES.map((p) => {
    const orbitRig = new THREE.Group()
    orbitRig.rotation.x = p.tilt
    orbitRig.rotation.y = p.kind === 'builder' ? 0.5 : p.kind === 'improver' ? -0.6 : -0.2
    const spin = new THREE.Group()
    spin.rotation.y = p.phase
    const sat = createSatellite(p.kind, p.color)
    sat.group.position.set(p.orbit, p.y * 0.4, 0)

    // trace de l'orbite
    const orbitRing = createAdditiveRing(p.orbit, 0.014, p.color, 0.32, 1.5)
    orbitRing.rotation.x = Math.PI / 2
    orbitRing.position.y = p.y * 0.4

    spin.add(sat.group)
    orbitRig.add(spin, orbitRing)
    group.add(orbitRig)
    return { orbitRig, spin, sat, orbitRing, def: p, orbitScale: 0 }
  })

  /* ── Constellation lointaine ── */
  const cPoints: THREE.Vector3[] = []
  const cCount = 54
  for (let i = 0; i < cCount; i++) {
    const a = rand() * Math.PI * 2
    const r = 15 + rand() * 20
    const y = (rand() - 0.5) * 22
    cPoints.push(V3(Math.cos(a) * r, y, -Math.abs(Math.sin(a)) * r - 8 + (rand() - 0.5) * 12))
  }
  const segs: THREE.Vector3[] = []
  for (let i = 0; i < cCount; i++) {
    for (let j = i + 1; j < cCount; j++) {
      if (rand() < 0.075 && cPoints[i].distanceTo(cPoints[j]) < 11) {
        segs.push(cPoints[i], cPoints[j])
      }
    }
  }
  const constellation = glowSegments2(segs, '#b49bff', 0.26, 1.3)
  group.add(constellation)
  const cDotGeo = new THREE.BufferGeometry().setFromPoints(cPoints)
  const cDots = new THREE.Points(
    cDotGeo,
    new THREE.PointsMaterial({
      color: new THREE.Color('#d9c8ff').multiplyScalar(1.5),
      size: 0.34,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  group.add(cDots)

  /* ── Disque de particules ── */
  const dust = createOrbitParticles({
    count: high ? 300 : 130,
    rMin: 2.6,
    rMax: 12.5,
    yMin: -2.2,
    yMax: 2.4,
    colorA: '#b388ff',
    colorB: '#ff4fa3',
    size: 1.05,
    speed: 0.3,
    opacity: 0.7,
    wobble: 0.9,
    flat: true,
  })
  dust.points.rotation.x = 0.28
  group.add(dust.points)

  /* ── Trajectoire : 9 jalons ascendants (2001 → 2026) ── */
  const timelineGroup = new THREE.Group()
  group.add(timelineGroup)
  const milestones: Array<{ g: THREE.Group; glow: THREE.Mesh; baseY: number; color: string }> = []
  const arcPts: THREE.Vector3[] = []
  const NODES = TIMELINE_COLORS.length
  for (let i = 0; i < NODES; i++) {
    const phi = THREE.MathUtils.degToRad(-68 + (i / (NODES - 1)) * 136)
    const radius = 10.8
    const baseY = -4.6 + i * 1.12
    const pos = V3(Math.sin(phi) * radius, baseY, -Math.cos(phi) * radius - 0.5)
    arcPts.push(pos)
    const node = new THREE.Group()
    node.position.copy(pos)
    const color = TIMELINE_COLORS[i]

    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), makeEmissive(color, 2.4))
    node.add(orb)

    const halo = createAdditiveRing(0.62, 0.028, color, 0.9, 2.0)
    halo.lookAt(V3(0, baseY, 12))
    node.add(halo)

    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.3, 0.035), makeEmissive(color, 1.2))
    stem.position.y = -0.85
    node.add(stem)

    const glow = makeGlowSprite(color, 2.4, 0.6, 2.5)
    node.add(glow)

    node.scale.setScalar(0.001)
    timelineGroup.add(node)
    milestones.push({ g: node, glow, baseY, color })
  }
  const arc = glowLine(arcPts, '#c49bff', 0.35, 1.3)
  timelineGroup.add(arc)

  const cameraPoints = [
    V3(-4.2, 1.9, 22.5),
    V3(1.6, 0.9, 19.2),
    V3(4.6, 2.3, 16.8),
    V3(1.8, 4.4, 20.5),
    V3(-5.2, 6.6, 28.5),
  ]

  const update = (ctx: UpdateContext) => {
    const { time, u } = ctx
    const awoken = smoothstep(0.02, 0.26, u)
    const postures = smoothstep(0.28, 0.44, u)
    const ascent = smootherstep(0.62, 0.9, u)
    const pulse = 0.92 + 0.08 * Math.sin(time * 1.7)

    // cristal
    coreMat.uniforms.uTime.value = time
    coreMat.uniforms.uIgnite.value = 0.62 + 0.42 * awoken + ascent * 0.12
    innerMat.uniforms.uTime.value = time * 1.4
    innerMat.uniforms.uIgnite.value = (0.7 + 0.4 * awoken) * pulse
    coreMesh.rotation.y = time * 0.22
    coreMesh.rotation.x = Math.sin(time * 0.27) * 0.22
    innerMesh.rotation.y = -time * 0.42
    const coreScale = lerp(0.8, 1.04, awoken) * (1 + 0.035 * Math.sin(time * 1.9))
    coreMesh.scale.setScalar(coreScale)
    innerMesh.scale.setScalar(coreScale)
    ;(coreGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.2 + 0.28 * awoken + 0.06 * Math.sin(time * 1.3)
    ;(coreGlowWarm.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.1 + 0.2 * postures
    coreGlow.lookAt(ctx.cameraPos)
    coreGlowWarm.lookAt(ctx.cameraPos)

    // armillaire
    for (const r of rings) {
      r.obj.rotation.z += ctx.dt * r.speed * (0.7 + awoken * 0.5)
      r.obj.rotation.x = r.tx + Math.sin(time * 0.22 + r.phase) * 0.16
      r.obj.rotation.y = Math.sin(time * 0.17 + r.phase * 1.3) * 0.22
    }

    // satellites
    satellites.forEach((s, i) => {
      s.spin.rotation.y += ctx.dt * s.def.speed * (0.45 + postures * 0.75 + awoken * 0.2)
      const sc = lerp(0.55, 1, postures) * (1 + 0.05 * Math.sin(time * 1.4 + i * 1.7))
      s.sat.group.scale.setScalar(sc)
      s.sat.group.rotation.y += ctx.dt * 0.7
      s.sat.group.rotation.x = Math.sin(time * 0.5 + i) * 0.4
      s.sat.glow.lookAt(ctx.cameraPos)
      ;(s.sat.glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.16 + 0.4 * postures
      const ringMat = s.orbitRing.material as THREE.MeshBasicMaterial
      ringMat.opacity = 0.14 + 0.3 * postures
      // Les orbites s'ouvrent pendant le deuxième mouvement
      const spread = 0.62 + 0.38 * smootherstep(0.24, 0.5, u)
      s.spin.position.x = 0
      s.spin.scale.setScalar(spread)
    })

    // jalons de trajectoire
    milestones.forEach((m, i) => {
      const start = 0.6 + i * 0.028
      const s = smoothstep(start, start + 0.11, u)
      m.g.scale.setScalar(Math.max(0.001, s))
      m.g.position.y = m.baseY + (1 - s) * -0.8 + Math.sin(time * 0.9 + i * 0.7) * 0.1
      m.glow.lookAt(ctx.cameraPos)
      ;(m.glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.35 + 0.3 * Math.sin(time * 1.2 + i)
    })
    ;(arc.material as THREE.LineBasicMaterial).opacity = 0.06 + 0.3 * ascent
    constellation.rotation.y = time * 0.006
    cDots.rotation.y = time * 0.008

    // particules
    dust.uniforms.uTime.value = time
    dust.uniforms.uOpacity.value = 0.3 + 0.42 * awoken
    dust.points.rotation.z = time * 0.015

    // lumières
    keyLight.intensity = 110 + 70 * awoken + 25 * postures
    rimLight.intensity = 60 + 60 * postures
    fillLight.intensity = 30 + 30 * ascent
  }

  const camera = (u: number, view: ViewInfo): CameraPose => {
    const t = clamp(u)
    const pos = sampleCurve(cameraPoints, t)
    const lookY = lerp(0.35, 0.9, smootherstep(0.55, 1, t))
    const look = V3(0, lookY, lerp(0, -3.0, smootherstep(0.7, 1, t)))
    const fov = lerp(45, 42, smoothstep(0, 0.7, t)) + smootherstep(0.78, 1, t) * 4
    return frameForView(pos, look, fov, view, {
      shiftX: lerp(0.38, 0.3, smootherstep(0.55, 1, t)),
      shiftY: 0,
      narrowPull: lerp(1.42, 1.52, smootherstep(0.55, 1, t)),
      narrowShiftX: 0,
      narrowShiftY: 0.3,
    })
  }

  return {
    group,
    palette: { deep: '#070516', a: '#3a1a8f', b: '#b388ff', c: '#ff4fa3' },
    update,
    camera,
    dispose: () => disposeObject(group),
  }
}

/* petit wrapper local pour éviter un import supplémentaire */
function glowSegments2(points: THREE.Vector3[], color: string, opacity: number, mult: number): THREE.LineSegments {
  const geo = new THREE.BufferGeometry().setFromPoints(points)
  const mat = new THREE.LineBasicMaterial({ transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })
  mat.color.set(color).multiplyScalar(mult)
  return new THREE.LineSegments(geo, mat)
}
