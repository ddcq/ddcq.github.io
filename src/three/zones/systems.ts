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
import { clamp, frameForView, lerp, smootherstep, V3 } from '../camera'
import type { CameraPose, Quality, UpdateContext, ViewInfo, Zone } from './types'
import { createInstrumentRing, edgeLines, glowLine } from './util'

interface StationDef {
  color: string
  build: (high: boolean) => { obj: THREE.Group; update: (t: number, dt: number, focus: number) => void }
}

const R = 15

/* ── 01 · Frontend — panneaux stratifiés ─────────────────────── */
function buildFrontend(high: boolean): ReturnType<StationDef['build']> {
  const obj = new THREE.Group()
  const slabGeo = new RoundedBoxGeometry(3.3, 0.1, 2.0, 2, 0.045)
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x0c1b3c,
    roughness: 0.16,
    metalness: 0.82,
    envMapIntensity: 1.5,
  })
  const slabs: THREE.Group[] = []
  const count = 5
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group()
    const mesh = new THREE.Mesh(slabGeo, slabMat)
    g.add(mesh, edgeLines(slabGeo, '#57e6ff', 0.85))
    const barMat = makeEmissive(i % 2 === 0 ? '#46e6ff' : '#b388ff', 1.9)
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(1.5 - i * 0.16, 0.035, 0.05), barMat)
    bar1.position.set(-0.55, 0.075, 0.72)
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.05), makeEmissive('#ffffff', 1.2))
    bar2.position.set(1.0, 0.075, 0.72)
    g.add(bar1, bar2)
    g.position.set(0, -1.7 + i * 0.84, i * 0.16)
    g.rotation.x = -0.34
    g.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.16
    obj.add(g)
    slabs.push(g)
  }
  // halo vertical derrière la pile
  const halo = createAdditiveRing(2.5, 0.03, '#46e6ff', 0.55, 1.8)
  halo.position.set(0, 0.1, -1.4)
  obj.add(halo)
  const halo2 = createAdditiveRing(3.1, 0.02, '#b388ff', 0.35, 1.6)
  halo2.position.set(0, 0.1, -1.8)
  obj.add(halo2)
  const spark = makeGlowSprite('#46e6ff', 4.2, 0.22, 2.8)
  spark.position.set(0, 0.2, 0.6)
  obj.add(spark)
  if (high) {
    const parts = createOrbitParticles({
      count: 60,
      rMin: 2.2,
      rMax: 4.2,
      yMin: -1.8,
      yMax: 1.8,
      colorA: '#46e6ff',
      colorB: '#8a6cff',
      size: 0.85,
      speed: 0.5,
      opacity: 0.6,
      wobble: 0.3,
    })
    obj.add(parts.points)
    return {
      obj,
      update: (t, dt, focus) => {
        parts.uniforms.uTime.value = t
        parts.uniforms.uOpacity.value = 0.25 + 0.5 * focus
        slabs.forEach((s, i) => {
          s.position.y = -1.7 + i * 0.84 + Math.sin(t * 0.9 + i * 0.7) * 0.09
          s.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.16 + Math.sin(t * 0.5 + i) * 0.07
          s.rotation.z = Math.sin(t * 0.6 + i * 0.8) * 0.025
        })
        halo.rotation.z = t * 0.25
        halo2.rotation.z = -t * 0.18
      },
    }
  }
  return {
    obj,
    update: (t) => {
      slabs.forEach((s, i) => {
        s.position.y = -1.7 + i * 0.84 + Math.sin(t * 0.9 + i * 0.7) * 0.09
        s.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.16 + Math.sin(t * 0.5 + i) * 0.07
      })
      halo.rotation.z = t * 0.25
    },
  }
}

/* ── 02 · Backend — moteur & piliers ─────────────────────────── */
function buildBackend(high: boolean): ReturnType<StationDef['build']> {
  const obj = new THREE.Group()
  const cage = new THREE.Group()
  obj.add(cage)
  const pillarGeo = new RoundedBoxGeometry(0.62, 3.2, 0.72, 2, 0.06)
  const pillarMat = makeMetal(0x1d2452, 0.28, 0.94)
  const slitGeo = new THREE.BoxGeometry(0.06, 2.3, 0.09)
  const slitMat = makeEmissive('#9a80ff', 2.2)
  const N = 8
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const p = new THREE.Mesh(pillarGeo, pillarMat)
    p.position.set(Math.cos(a) * 2.35, -0.55 + (i % 2) * 0.18, Math.sin(a) * 2.35)
    p.rotation.y = -a
    const slit = new THREE.Mesh(slitGeo, slitMat)
    slit.position.set(-0.34, 0.1, 0)
    p.add(slit)
    // arrondi supérieur éclairé
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.035, 0.12), makeEmissive('#6f7bff', 1.7))
    cap.position.set(0, 1.62, 0.17)
    p.add(cap)
    cage.add(p)
  }
  const coreMat = createEnergyCoreMaterial({ core: '#f6f0ff', mid: '#9d86ff', edge: '#3a25c9', amp: 0.24 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, high ? 3 : 2), coreMat)
  obj.add(core)
  const glow = makeGlowSprite('#8a6cff', 6.5, 0.5, 2.6)
  obj.add(glow)
  const ringA = createAdditiveRing(2.95, 0.028, '#8a6cff', 0.75, 1.9)
  const ringB = createInstrumentRing(3.45, '#6f7bff', 18, 0x1a2150)
  ringA.rotation.x = 1.15
  ringB.rotation.x = -0.75
  obj.add(ringA, ringB)
  return {
    obj,
    update: (t, dt, focus) => {
      cage.rotation.y += dt * (0.16 + focus * 0.2)
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.66 + 0.3 * focus + 0.06 * Math.sin(t * 2.2)
      core.rotation.y = t * 0.4
      core.rotation.x = t * 0.23
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.26 + 0.25 * focus
      ringA.rotation.z = t * 0.5
      ringA.rotation.y = t * 0.3
      ringB.rotation.z = -t * 0.24
    },
  }
}

/* ── 03 · Data — réseau cristallin ───────────────────────────── */
function buildData(high: boolean): ReturnType<StationDef['build']> {
  const obj = new THREE.Group()
  const lattice = new THREE.Group()
  lattice.rotation.set(0.4, 0.6, 0.12)
  obj.add(lattice)
  const cubes: Array<[number, number, number]> = []
  const [N, spacing] = [4, 0.78]
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++)
      for (let z = 0; z < N; z++) {
        cubes.push([(x - (N - 1) / 2) * spacing, (y - (N - 1) / 2) * spacing, (z - (N - 1) / 2) * spacing])
      }
  const dummy = new THREE.Object3D()
  const cubeGeo = new RoundedBoxGeometry(0.4, 0.4, 0.4, 2, 0.06)
  const metal = new THREE.InstancedMesh(cubeGeo, makeMetal(0x8f6a2c, 0.3, 0.92), cubes.length)
  const litList = cubes.filter((_, i) => i % 5 === 0 || i % 11 === 2)
  const lit = new THREE.InstancedMesh(cubeGeo, makeEmissive('#ffb454', 2.1), litList.length)
  cubes.forEach((p, i) => {
    dummy.position.set(p[0], p[1], p[2])
    dummy.rotation.set(0, 0, 0)
    dummy.scale.setScalar(i % 7 === 0 ? 1.12 : 0.94)
    dummy.updateMatrix()
    metal.setMatrixAt(i, dummy.matrix)
  })
  litList.forEach((p, i) => {
    dummy.position.set(p[0], p[1], p[2])
    dummy.scale.setScalar(1.06)
    dummy.updateMatrix()
    lit.setMatrixAt(i, dummy.matrix)
  })
  metal.instanceMatrix.needsUpdate = true
  lit.instanceMatrix.needsUpdate = true
  lattice.add(metal, lit)

  const beams: THREE.Mesh[] = []
  for (let i = 0; i < 3; i++) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 5.4, 6, 1, true),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }),
    )
    ;(beam.material as THREE.MeshBasicMaterial).color.set('#ffc46b').multiplyScalar(1.5)
    const a = (i / 3) * Math.PI * 2 + 0.5
    beam.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95)
    obj.add(beam)
    beams.push(beam)
  }

  const ringA = createAdditiveRing(3.15, 0.028, '#ffb454', 0.7, 1.8)
  ringA.rotation.x = Math.PI / 2
  const ringB = createInstrumentRing(3.55, '#ffb454', 22, 0x3a2a12)
  ringB.rotation.x = Math.PI / 2 - 0.16
  obj.add(ringA, ringB)
  const glow = makeGlowSprite('#ffb454', 6.0, 0.34, 2.7)
  obj.add(glow)

  return {
    obj,
    update: (t, dt, focus) => {
      lattice.rotation.y = t * 0.22 + 0.5
      lattice.rotation.x = 0.38 + Math.sin(t * 0.4) * 0.12
      lattice.scale.setScalar(0.95 + 0.05 * focus + 0.015 * Math.sin(t * 1.4))
      ringA.rotation.z = t * 0.3
      ringB.rotation.z = -t * 0.14
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.2 + 0.22 * focus
      beams.forEach((b, i) => {
        ;(b.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.3 * Math.max(0, Math.sin(t * 1.6 + i * 2.1))
        b.rotation.y = t * 0.3
      })
      void dt
    },
  }
}

/* ── 04 · DevOps & Craft — relais orbital ────────────────────── */
function buildDevops(high: boolean): ReturnType<StationDef['build']> {
  const obj = new THREE.Group()
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 2.9, 8), makeMetal(0x3a2145, 0.26, 0.94))
  obj.add(core)
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, high ? 2 : 1),
    createEnergyCoreMaterial({ core: '#fff0f8', mid: '#ff6bb0', edge: '#a8206e', amp: 0.22 }),
  )
  obj.add(orb)
  const glow = makeGlowSprite('#ff5fa2', 5.2, 0.4, 2.6)
  obj.add(glow)

  const rigs: Array<{ g: THREE.Group; rx: number; rz: number; speed: number }> = []
  const defs = [
    { r: 2.25, color: '#ff5fa2', rx: 1.1, rz: 0.25, speed: 0.5, sats: 2 },
    { r: 2.95, color: '#8a6cff', rx: -0.7, rz: 0.9, speed: -0.36, sats: 2 },
    { r: 3.6, color: '#46e6ff', rx: 0.35, rz: -0.55, speed: 0.28, sats: 3 },
  ]
  const sats: Array<{ mesh: THREE.Mesh; angle: number }> = []
  defs.forEach((d) => {
    const g = new THREE.Group()
    g.rotation.set(d.rx, 0, d.rz)
    const ring = createAdditiveRing(d.r, 0.03, d.color, 0.8, 1.9)
    g.add(ring)
    const tick = createInstrumentRing(d.r + 0.16, d.color, 10, 0x2b1c3d)
    tick.scale.setScalar(0.98)
    g.add(tick)
    for (let s = 0; s < d.sats; s++) {
      const mesh = new THREE.Mesh(
        s % 2 === 0 ? new RoundedBoxGeometry(0.34, 0.34, 0.34, 2, 0.05) : new THREE.OctahedronGeometry(0.26, 0),
        makeMetal(0x3a2c5a, 0.25, 0.9),
      )
      const e = edgeLines(mesh.geometry, d.color, 0.9)
      mesh.add(e)
      g.add(mesh)
      sats.push({ mesh, angle: (s / d.sats) * Math.PI * 2 })
    }
    obj.add(g)
    rigs.push({ g, rx: d.rx, rz: d.rz, speed: d.speed })
  })

  // arcs de pipeline (points lumineux)
  const dots = new THREE.Group()
  defs.forEach((d, k) => {
    const count = 5
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + k
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), makeEmissive(d.color, 2.0))
      m.position.set(Math.cos(a) * (d.r + 0.65), Math.sin(a) * 0.28 * (k - 1), Math.sin(a) * (d.r + 0.65))
      dots.add(m)
    }
  })
  obj.add(dots)

  return {
    obj,
    update: (t, dt, focus) => {
      rigs.forEach((r, i) => {
        r.g.rotation.z = r.rz + t * r.speed * (0.62 + 0.4 * focus)
        r.g.rotation.x = r.rx + Math.sin(t * 0.35 + i * 1.4) * 0.12
      })
      sats.forEach((s, i) => {
        const defIndex = i < 2 ? 0 : i < 4 ? 1 : 2
        const r = defs[defIndex].r
        const a = s.angle + t * (defIndex % 2 === 0 ? 0.45 : -0.38)
        s.mesh.position.set(Math.cos(a) * r, Math.sin(a) * r, 0)
        s.mesh.rotation.z = a
      })
      orb.rotation.y = t * 0.7
      orb.rotation.x = t * 0.4
      dots.rotation.y = -t * 0.12
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.24 + 0.2 * focus
      void dt
    },
  }
}

/* ── 05 · Émergent — émetteur de signal ──────────────────────── */
function buildEmerging(high: boolean): ReturnType<StationDef['build']> {
  const obj = new THREE.Group()
  const coreMat = createEnergyCoreMaterial({ core: '#fff6ee', mid: '#ff9a6e', edge: '#b33a12', amp: 0.34 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, high ? 4 : 2), coreMat)
  obj.add(core)
  const glow = makeGlowSprite('#ff7a59', 6.6, 0.45, 2.6)
  obj.add(glow)

  const pulses: THREE.Mesh[] = []
  for (let i = 0; i < 3; i++) {
    const ring = createAdditiveRing(1.2, 0.03, i === 0 ? '#ff7a59' : i === 1 ? '#ffc857' : '#ff5fa2', 0.8, 2.0)
    ring.rotation.x = Math.PI / 2
    ring.position.y = 0.1
    obj.add(ring)
    pulses.push(ring)
  }
  const halo = createInstrumentRing(2.6, '#ffc857', 20, 0x3b2516)
  halo.rotation.x = 1.3
  obj.add(halo)

  const carousel = new THREE.Group()
  obj.add(carousel)
  const finGeo = new RoundedBoxGeometry(0.16, 1.9, 0.66, 2, 0.05)
  const finMat = makeMetal(0x3d2a20, 0.3, 0.9)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2
    const fin = new THREE.Mesh(finGeo, finMat)
    fin.position.set(Math.cos(a) * 2.35, 0, Math.sin(a) * 2.35)
    fin.rotation.y = -a + Math.PI / 2
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.05), makeEmissive('#ff7a59', 2.0))
    strip.position.set(0, 0.1, 0.35)
    fin.add(strip)
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), makeEmissive('#ffc857', 2.2))
    tip.position.set(0, 1.08, 0)
    fin.add(tip)
    carousel.add(fin)
  }

  const parts = createOrbitParticles({
    count: high ? 110 : 50,
    rMin: 2.0,
    rMax: 5.8,
    yMin: -1.8,
    yMax: 2.0,
    colorA: '#ff7a59',
    colorB: '#ffc857',
    size: 0.9,
    speed: 0.55,
    opacity: 0.65,
    wobble: 1.1,
  })
  obj.add(parts.points)

  return {
    obj,
    update: (t, dt, focus) => {
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.7 + 0.34 * focus + 0.07 * Math.sin(t * 2.6)
      core.rotation.y = t * 0.3
      core.rotation.x = -t * 0.2
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.26 + 0.24 * focus
      pulses.forEach((ring, i) => {
        const ph = (t * 0.3 + i / 3) % 1
        ring.scale.setScalar(1 + ph * 2.3)
        ;(ring.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * (0.35 + 0.5 * focus)
      })
      halo.rotation.z = t * 0.2
      carousel.rotation.y += dt * 0.22
      parts.uniforms.uTime.value = t
      parts.uniforms.uOpacity.value = 0.25 + 0.45 * focus
    },
  }
}

export function createSystemsZone(quality: Quality): Zone {
  const group = new THREE.Group()
  const high = quality === 'high'

  /* ── Lumières ── */
  group.add(new THREE.AmbientLight(0x1c2660, 0.7))
  const key = new THREE.PointLight(0x6f7bff, 380, 80, 1.6)
  key.position.set(0, 8, 6)
  const warm = new THREE.PointLight(0xffb454, 180, 60, 1.7)
  warm.position.set(8, -4, 4)
  const cyan = new THREE.PointLight(0x46e6ff, 160, 60, 1.7)
  cyan.position.set(-9, 3, 4)
  group.add(key, warm, cyan)

  const builders: StationDef[] = [
    { color: '#46e6ff', build: buildFrontend },
    { color: '#8a6cff', build: buildBackend },
    { color: '#ffb454', build: buildData },
    { color: '#ff5fa2', build: buildDevops },
    { color: '#ff7a59', build: buildEmerging },
  ]

  const stations: Array<{ pos: THREE.Vector3; def: StationDef; posAngle: number; holder: THREE.Group }> = []
  const stationObjs: Array<{ obj: THREE.Group; update: (t: number, dt: number, focus: number) => void }> = []

  builders.forEach((def, k) => {
    const theta = THREE.MathUtils.degToRad(-56 + k * 28)
    const pos = V3(Math.sin(theta) * R, (k % 2 === 0 ? 0.35 : -0.35), R - Math.cos(theta) * R)
    const holder = new THREE.Group()
    holder.position.copy(pos)
    holder.rotation.y = Math.PI - theta
    const built = def.build(high)
    holder.add(built.obj)

    // socle + halo d'étape
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.3, 0.28, 40), makeMetal(0x131b42, 0.36, 0.9))
    base.position.y = -2.55
    holder.add(base)
    const baseRing = createAdditiveRing(3.25, 0.035, def.color, 0.85, 1.9)
    baseRing.rotation.x = Math.PI / 2
    baseRing.position.y = -2.38
    holder.add(baseRing)
    const baseRing2 = createAdditiveRing(2.3, 0.02, def.color, 0.5, 1.6)
    baseRing2.rotation.x = Math.PI / 2
    baseRing2.position.y = -2.39
    holder.add(baseRing2)

    // cage lumineuse verticale (très discrète)
    const cageMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.028,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    cageMat.color.set(def.color).multiplyScalar(1.2)
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 9.5, 40, 1, true), cageMat)
    cage.position.y = 2.2
    holder.add(cage)

    group.add(holder)
    stations.push({ pos, def, posAngle: theta, holder })
    stationObjs.push(built)
  })

  /* ── Toile de fond : réacteur orbital central ── */
  const backdrop = new THREE.Group()
  backdrop.position.set(0, 1.5, 13.5)
  group.add(backdrop)
  const bCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.6, high ? 4 : 2),
    createEnergyCoreMaterial({ core: '#eef4ff', mid: '#6f8bff', edge: '#1b2ac9', amp: 0.3 }),
  )
  backdrop.add(bCore)
  const bGlow = makeGlowSprite('#5f78ff', 16, 0.34, 2.4)
  backdrop.add(bGlow)
  const bRings = [
    createInstrumentRing(6.4, '#6f7bff', 32, 0x1a2352),
    createInstrumentRing(8.4, '#ffb454', 40, 0x1a2352),
    createAdditiveRing(7.4, 0.05, '#46e6ff', 0.55, 1.7),
  ]
  const bRingTilts = [
    [1.25, 0.1, 0],
    [-0.9, 0.5, 0.35],
    [0.4, -0.3, 0.8],
  ]
  bRings.forEach((r, i) => {
    r.rotation.set(bRingTilts[i][0], bRingTilts[i][1], bRingTilts[i][2])
    backdrop.add(r)
  })

  /* ── Piste orbitale & connecteurs ── */
  const trackMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  trackMat.color.set('#5f78ff').multiplyScalar(1.3)
  const track = new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 6, 220), trackMat)
  track.rotation.x = Math.PI / 2
  track.position.set(0, -2.62, R)
  group.add(track)
  const track2 = new THREE.Mesh(new THREE.TorusGeometry(R + 2.6, 0.022, 6, 220), trackMat)
  track2.rotation.x = Math.PI / 2
  track2.position.set(0, -2.62, R)
  group.add(track2)
  stations.forEach((s, k) => {
    const line = glowLine([V3(0, -2.55, R), V3(s.pos.x, -2.55, s.pos.z)], k % 2 === 0 ? s.def.color : '#6f7bff', 0.3, 1.3)
    group.add(line)
  })
  // poussière spatiale colorée
  const dust = createOrbitParticles({
    count: high ? 180 : 80,
    rMin: 8,
    rMax: 26,
    yMin: -4,
    yMax: 9,
    colorA: '#6f7bff',
    colorB: '#ffb454',
    size: 1.0,
    speed: 0.14,
    opacity: 0.45,
    wobble: 1.4,
    flat: true,
  })
  dust.points.position.set(0, 1, R)
  group.add(dust.points)

  const tmpUpdate = (ctx: UpdateContext) => {
    const { time, dt, u } = ctx
    const s = clamp(u, 0, 0.99999) * 5
    const cur = Math.min(4, Math.floor(s))
    const f = s - cur
    let effS = s
    if (cur < 4 && f > 0.66) effS = cur + smootherstep(0.66, 0.985, f)

    stations.forEach((st, k) => {
      const dist = Math.abs(effS - k)
      const focus = clamp(1 - dist)
      st.holder.visible = dist < 0.985
      stationObjs[k].update(time, dt, focus)
    })
    void cur
    bCore.rotation.y = time * 0.14
    bCore.rotation.x = time * 0.08
    ;(bCore.material as THREE.ShaderMaterial).uniforms.uTime.value = time
    ;(bGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.26 + 0.08 * Math.sin(time * 1.2)
    bGlow.lookAt(ctx.cameraPos)
    bRings.forEach((r, i) => {
      r.rotation.z = bRingTilts[i][2] + time * (i % 2 === 0 ? 0.06 : -0.05)
      r.rotation.x = bRingTilts[i][0] + Math.sin(time * 0.2 + i) * 0.1
    })
    dust.uniforms.uTime.value = time
    warm.intensity = 140 + 60 * Math.sin(time * 0.8)
  }

  /* ── Caméra à étapes ── */
  const baseFor = (k: number) => {
    const theta = stations[k].posAngle
    const out = V3(Math.sin(theta), 0, -Math.cos(theta))
    const pos = stations[k].pos.clone().addScaledVector(out, 17.0)
    pos.y = 2.3 + (k % 2 === 0 ? 0.3 : -0.2)
    const look = stations[k].pos.clone().add(V3(0, 0.25, 0))
    return { pos, look, fov: 46, shiftX: 0.38 }
  }

  const camera = (u: number, view: ViewInfo): CameraPose => {
    const s = clamp(u, 0, 0.99999) * 5
    const k = Math.min(4, Math.floor(s))
    const f = s - k
    const a = baseFor(k)
    let pos = a.pos.clone()
    let look = a.look.clone()
    let fov = a.fov
    let shiftX = a.shiftX

    if (k < 4) {
      const b = baseFor(k + 1)
      const tr = smootherstep(0.66, 0.985, f)
      if (tr > 0) {
        pos = a.pos.clone().lerp(b.pos, tr)
        look = a.look.clone().lerp(b.look, tr)
        // léger envol pendant le transfert
        pos.y += Math.sin(Math.PI * tr) * 2.6
        fov = lerp(a.fov, b.fov, tr) + Math.sin(Math.PI * tr) * 5
        shiftX = lerp(a.shiftX, b.shiftX, tr)
      }
    }
    return frameForView(pos, look, fov, view, {
      shiftX,
      shiftY: 0,
      narrowPull: 1.56,
      narrowShiftX: 0,
      narrowShiftY: 0.3,
    })
  }

  return {
    group,
    palette: { deep: '#04051a', a: '#1b2a9a', b: '#6f8bff', c: '#ffb454' },
    update: tmpUpdate,
    camera,
    dispose: () => disposeObject(group),
  }
}
