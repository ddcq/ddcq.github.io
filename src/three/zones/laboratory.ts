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
import { clamp, frameForView, lerp, smootherstep, smoothstep, V3 } from '../camera'
import type { CameraPose, Quality, UpdateContext, ViewInfo, Zone } from './types'
import { createInstrumentRing, edgeLines, glowLine, glowSegments } from './util'
import type { LabArtifactKind } from '../../experience/content'

interface PodDef {
  accent: string
  accent2: string
  kind: LabArtifactKind
  side: 'right' | 'left'
}

interface BuiltArtifact {
  group: THREE.Group
  glows: THREE.Mesh[]
  update: (t: number, dt: number, active: number) => void
}

function makePod(accent: string, accent2: string) {
  const g = new THREE.Group()
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.5, 0.24, 48), makeMetal(0x0c2a2c, 0.36, 0.9))
  base.position.y = -2.75
  g.add(base)
  const rim = createAdditiveRing(3.38, 0.04, accent, 0.85, 1.9)
  rim.rotation.x = Math.PI / 2
  rim.position.y = -2.6
  g.add(rim)
  const rim2 = createAdditiveRing(2.6, 0.022, accent2, 0.5, 1.6)
  rim2.rotation.x = Math.PI / 2
  rim2.position.y = -2.6
  g.add(rim2)
  const ticks = createInstrumentRing(3.62, accent2, 24, 0x0e3032)
  ticks.rotation.x = Math.PI / 2
  ticks.position.y = -2.62
  g.add(ticks)
  // arche holographique
  const arcMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  arcMat.color.set(accent).multiplyScalar(1.6)
  const arc = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.03, 6, 100, Math.PI * 0.85), arcMat)
  arc.rotation.z = Math.PI * 0.075
  arc.position.set(0, 0.35, -1.6)
  g.add(arc)
  const arc2 = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.02, 6, 100, Math.PI * 0.5), arcMat.clone())
  ;(arc2.material as THREE.MeshBasicMaterial).color.set(accent2).multiplyScalar(1.4)
  ;(arc2.material as THREE.MeshBasicMaterial).opacity = 0.3
  arc2.rotation.z = Math.PI * 0.25
  arc2.position.set(0, 0.35, -1.65)
  g.add(arc2)
  return g
}

/* ── 01 · Runes (Oracle d'Asgard) ────────────────────────────── */
function buildRunes(accent: string, accent2: string, high: boolean): BuiltArtifact {
  const g = new THREE.Group()
  const ring = new THREE.Group()
  g.add(ring)
  const stoneGeo = new RoundedBoxGeometry(0.62, 2.0, 0.22, 2, 0.06)
  const stoneMat = makeMetal(0x2c2a22, 0.34, 0.88)
  const stones: THREE.Group[] = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const s = new THREE.Group()
    const stone = new THREE.Mesh(stoneGeo, stoneMat)
    stone.add(edgeLines(stoneGeo, accent, 0.8))
    s.add(stone)
    // glyphes
    for (let j = 0; j < 3; j++) {
      const w = j === 1 ? 0.3 : 0.16
      const glyph = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.07, 0.04),
        makeEmissive(j % 2 === 0 ? accent : accent2, 2.3),
      )
      glyph.position.set(j === 2 ? 0.08 : -0.04, 0.5 - j * 0.42, 0.13)
      glyph.rotation.z = j === 1 ? 1.2 : 0.2
      stone.add(glyph)
    }
    s.position.set(Math.cos(a) * 2.15, 0.1, Math.sin(a) * 2.15)
    s.rotation.y = -a + Math.PI / 2
    s.rotation.x = -0.06
    ring.add(s)
    stones.push(s)
  }
  const coreMat = createEnergyCoreMaterial({ core: '#fff9e8', mid: accent, edge: accent2, amp: 0.3 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, high ? 3 : 2), coreMat)
  g.add(core)
  const glow = makeGlowSprite(accent, 5.4, 0.45, 2.6)
  g.add(glow)
  const ringA = createAdditiveRing(2.15, 0.032, accent, 0.65, 1.9)
  ringA.rotation.x = Math.PI / 2
  ringA.position.y = 0.1
  g.add(ringA)
  const ringB = createAdditiveRing(2.7, 0.02, accent2, 0.45, 1.7)
  ringB.rotation.set(1.15, 0.3, 0)
  g.add(ringB)
  const parts = createOrbitParticles({
    count: high ? 80 : 40,
    rMin: 0.7,
    rMax: 2.6,
    yMin: -1.6,
    yMax: 1.6,
    colorA: accent,
    colorB: accent2,
    size: 0.9,
    speed: 0.5,
    opacity: 0.65,
    wobble: 0.5,
  })
  g.add(parts.points)
  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      ring.rotation.y += dt * (0.16 + active * 0.18)
      stones.forEach((s, i) => {
        s.position.y = 0.1 + Math.sin(t * 0.9 + i * 1.1) * 0.12
      })
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.7 + active * 0.38 + 0.08 * Math.sin(t * 2.4)
      core.rotation.y = t * 0.5
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.26 + active * 0.24
      ringA.rotation.z = t * 0.25
      ringB.rotation.z = -t * 0.18
      parts.uniforms.uTime.value = t
      parts.uniforms.uOpacity.value = 0.25 + 0.4 * active
    },
  }
}

/* ── 02 · Tank (HeadGames) ───────────────────────────────────── */
function buildTank(accent: string, accent2: string, _high: boolean): BuiltArtifact {
  const g = new THREE.Group()
  const arena = new THREE.Group()
  arena.rotation.y = 0.4
  g.add(arena)
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 0.24, 6), makeMetal(0x2a1520, 0.34, 0.9))
  floor.position.y = -2.1
  arena.add(floor)
  const floorEdges = edgeLines(floor.geometry, accent, 0.85)
  floorEdges.position.y = -2.1
  arena.add(floorEdges)
  const hexRing = createAdditiveRing(2.3, 0.03, accent2, 0.65, 1.8)
  hexRing.rotation.x = Math.PI / 2
  hexRing.position.y = -1.96
  arena.add(hexRing)
  // obstacles
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.7, 0.6, 2, 0.08), makeMetal(0x1e2a3c, 0.3, 0.9))
    box.position.set(Math.cos(a) * 1.9, -1.6, Math.sin(a) * 1.9)
    box.rotation.y = a
    box.add(edgeLines(box.geometry, accent2, 0.6))
    arena.add(box)
  }

  // tank
  const tank = new THREE.Group()
  tank.position.y = -0.75
  arena.add(tank)
  const bodyGeo = new RoundedBoxGeometry(1.6, 0.56, 1.05, 3, 0.14)
  const body = new THREE.Mesh(bodyGeo, makeMetal(0x4c1d1c, 0.26, 0.92))
  body.add(edgeLines(bodyGeo, accent, 0.9))
  tank.add(body)
  // chenilles
  for (const sz of [-1, 1]) {
    const track = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.36, 0.3, 2, 0.1), makeMetal(0x1c1418, 0.5, 0.8))
    track.position.set(0, -0.3, sz * 0.52)
    tank.add(track)
  }
  const turretRig = new THREE.Group()
  turretRig.position.y = 0.4
  tank.add(turretRig)
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.36, 12), makeMetal(0x5a2420, 0.26, 0.92))
  turret.add(edgeLines(turret.geometry, accent, 0.7))
  turretRig.add(turret)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 1.75, 10), makeMetal(0x33202a, 0.3, 0.92))
  barrel.rotation.z = -Math.PI / 2
  barrel.position.set(0.95, 0.06, 0)
  turretRig.add(barrel)
  const muzzle = createAdditiveRing(0.16, 0.03, accent2, 0.9, 2.0)
  muzzle.rotation.y = Math.PI / 2
  muzzle.position.set(1.83, 0.06, 0)
  turretRig.add(muzzle)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 10, 8),
    makeEmissive(accent2, 2.2),
  )
  dome.position.set(-0.12, 0.24, 0)
  turretRig.add(dome)
  // halo sous le tank
  const under = createAdditiveRing(1.35, 0.03, accent2, 0.7, 1.8)
  under.rotation.x = Math.PI / 2
  under.position.y = -0.5
  tank.add(under)
  const glow = makeGlowSprite(accent2, 3.4, 0.35, 2.6)
  glow.position.set(0, -0.2, 0)
  tank.add(glow)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      tank.position.y = -0.72 + Math.sin(t * 1.5) * 0.12
      tank.rotation.z = Math.sin(t * 0.9) * 0.05
      turretRig.rotation.y = Math.sin(t * 0.6) * 0.9
      arena.rotation.y = 0.4 + Math.sin(t * 0.22) * 0.25
      hexRing.rotation.z = t * 0.2
      under.rotation.z = -t * 0.5
      const s = 0.85 + 0.15 * Math.sin(t * 2.2)
      under.scale.setScalar(s)
      muzzle.scale.setScalar(0.8 + 0.4 * Math.abs(Math.sin(t * 2.4)))
      dome.scale.setScalar(0.9 + 0.2 * Math.sin(t * 3.1))
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.22 + active * 0.22
      void dt
    },
  }
}

/* ── 03 · Board (assistant vocal embarqué) ───────────────────── */
function buildBoard(accent: string, accent2: string, _high: boolean): BuiltArtifact {
  const g = new THREE.Group()
  const board = new THREE.Group()
  board.rotation.set(-0.62, 0.35, 0.08)
  g.add(board)

  const pcbGeo = new RoundedBoxGeometry(3.1, 0.12, 2.05, 2, 0.06)
  const pcb = new THREE.Mesh(pcbGeo, makeMetal(0x0e322f, 0.4, 0.72))
  pcb.add(edgeLines(pcbGeo, accent2, 0.85))
  board.add(pcb)

  // puce principale
  const chipGeo = new RoundedBoxGeometry(0.85, 0.16, 0.85, 2, 0.04)
  const chip = new THREE.Mesh(chipGeo, makeMetal(0x15171f, 0.45, 0.75))
  chip.position.set(0.52, 0.14, 0.05)
  chip.add(edgeLines(chipGeo, accent, 0.8))
  board.add(chip)
  const pinGeo = new THREE.BoxGeometry(0.045, 0.045, 0.2)
  const pinMat = makeEmissive(accent, 1.7)
  for (let i = 0; i < 6; i++) {
    const off = -0.32 + i * 0.128
    const p1 = new THREE.Mesh(pinGeo, pinMat)
    p1.position.set(0.52 + off, 0.14, 0.54)
    const p2 = p1.clone()
    p2.position.z = -0.44
    board.add(p1, p2)
  }
  // module RF
  const rfGeo = new RoundedBoxGeometry(0.78, 0.14, 0.52, 2, 0.04)
  const rf = new THREE.Mesh(rfGeo, makeMetal(0x3a3f4a, 0.4, 0.8))
  rf.position.set(-0.88, 0.13, -0.5)
  rf.add(edgeLines(rfGeo, accent2, 0.65))
  board.add(rf)
  // antenne serpentine
  const antPts = [
    V3(0.45, 0.1, -0.88),
    V3(0.45, 0.1, -0.98),
    V3(0.7, 0.1, -0.98),
    V3(0.7, 0.1, -0.88),
    V3(0.95, 0.1, -0.88),
    V3(0.95, 0.1, -0.98),
    V3(1.2, 0.1, -0.98),
    V3(1.2, 0.1, -0.88),
  ]
  board.add(glowLine(antPts, accent, 0.95, 2.0))
  // connecteur & LED
  const conn = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.2, 0.42, 2, 0.05), makeMetal(0x6c7684, 0.3, 0.95))
  conn.position.set(-2.0, 0.08, 0.35)
  board.add(conn)
  const leds: THREE.Mesh[] = []
  ;[accent, accent2, '#ff5f6e'].forEach((c, i) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.12), makeEmissive(c, 2.4))
    led.position.set(-0.6 + i * 0.28, 0.12, 0.86)
    board.add(led)
    leds.push(led)
  })
  // plan holographique sous la carte
  const holoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.15),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  )
  ;(holoPlane.material as THREE.MeshBasicMaterial).color.set(accent2).multiplyScalar(1.3)
  holoPlane.position.set(0.1, -0.42, 0.3)
  holoPlane.rotation.set(-0.62, 0.35, 0.08)
  g.add(holoPlane)

  const ringA = createAdditiveRing(2.55, 0.03, accent, 0.65, 1.8)
  ringA.rotation.x = 1.1
  g.add(ringA)
  const glow = makeGlowSprite(accent, 4.6, 0.32, 2.7)
  g.add(glow)

  return {
    group: g,
    glows: [glow],
    update: (t, _dt, active) => {
      board.position.y = Math.sin(t * 1.2) * 0.14
      board.rotation.x = -0.62 + Math.sin(t * 0.5) * 0.08
      board.rotation.y = 0.35 + Math.sin(t * 0.4) * 0.28
      board.rotation.z = 0.08 + Math.sin(t * 0.7) * 0.05
      leds.forEach((l, i) => {
        const k = 0.5 + 0.5 * Math.sin(t * 3.2 + i * 2.1)
        l.scale.setScalar(0.6 + 0.6 * k + active * 0.2)
      })
      holoPlane.position.y = -0.42 + Math.sin(t * 1.2) * 0.14
      ringA.rotation.z = t * 0.25
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.2 + active * 0.2
    },
  }
}

/* ── 04 · Neural (IA locale) ─────────────────────────────────── */
function buildNeural(accent: string, accent2: string, high: boolean): BuiltArtifact {
  const g = new THREE.Group()
  const net = new THREE.Group()
  net.rotation.y = 0.42
  g.add(net)
  const layers = [3, 5, 5, 3]
  const layerNodes: THREE.Vector3[][] = []
  layers.forEach((n, li) => {
    const x = -2.25 + (li / (layers.length - 1)) * 4.5
    const arr: THREE.Vector3[] = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (li % 2) * 0.5
      const r = n === 1 ? 0 : 1.35
      arr.push(V3(x, Math.cos(a) * r, Math.sin(a) * r))
    }
    layerNodes.push(arr)
  })
  const nodeGeo = new THREE.IcosahedronGeometry(0.19, 1)
  const allNodes: THREE.Vector3[] = []
  layerNodes.forEach((arr) => arr.forEach((p) => allNodes.push(p)))
  const nodeMesh = new THREE.InstancedMesh(nodeGeo, makeEmissive(accent, 2.0), allNodes.length)
  const dummy = new THREE.Object3D()
  allNodes.forEach((p, i) => {
    dummy.position.copy(p)
    dummy.scale.setScalar(i % 4 === 0 ? 1.35 : 1)
    dummy.updateMatrix()
    nodeMesh.setMatrixAt(i, dummy.matrix)
  })
  nodeMesh.instanceMatrix.needsUpdate = true
  // instanceColor : alternance accent / accent2
  const cA = new THREE.Color(accent).multiplyScalar(2.0)
  const cB = new THREE.Color(accent2).multiplyScalar(1.8)
  allNodes.forEach((_, i) => nodeMesh.setColorAt(i, i % 3 === 0 ? cB : cA))
  if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true
  net.add(nodeMesh)

  const segs: THREE.Vector3[] = []
  for (let l = 0; l < layerNodes.length - 1; l++) {
    for (const a of layerNodes[l]) for (const b of layerNodes[l + 1]) segs.push(a, b)
  }
  const links = glowSegments(segs, accent2, 0.32, 1.5)
  net.add(links)

  // noyau
  const coreMat = createEnergyCoreMaterial({ core: '#f4f0ff', mid: accent, edge: accent2, amp: 0.26 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, high ? 3 : 2), coreMat)
  net.add(core)
  const glow = makeGlowSprite(accent, 5.2, 0.4, 2.6)
  g.add(glow)
  const ringA = createAdditiveRing(2.6, 0.03, accent, 0.6, 1.8)
  ringA.rotation.x = 1.0
  ringA.rotation.y = 0.4
  g.add(ringA)
  const ringB = createAdditiveRing(3.05, 0.02, accent2, 0.42, 1.6)
  ringB.rotation.x = -0.7
  g.add(ringB)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      net.rotation.y = 0.42 + Math.sin(t * 0.32) * 0.42
      net.rotation.x = Math.sin(t * 0.25) * 0.14
      ;(links.material as THREE.LineBasicMaterial).opacity = 0.16 + 0.18 * active + 0.08 * Math.sin(t * 2.2)
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.65 + active * 0.35 + 0.08 * Math.sin(t * 2.0)
      core.rotation.y = t * 0.4
      ringA.rotation.z += dt * 0.25
      ringB.rotation.z -= dt * 0.18
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.22 + active * 0.22
    },
  }
}

/* ── 05 · Equalizer (AI Music) ───────────────────────────────── */
function buildEqualizer(accent: string, accent2: string, _high: boolean): BuiltArtifact {
  const g = new THREE.Group()
  const BARS = 28
  const barGeo = new THREE.BoxGeometry(0.15, 1, 0.15)
  const barMat = new THREE.MeshBasicMaterial({ toneMapped: false })
  const bars = new THREE.InstancedMesh(barGeo, barMat, BARS)
  bars.frustumCulled = false
  g.add(bars)
  const dummy = new THREE.Object3D()
  const colA = new THREE.Color(accent)
  const colB = new THREE.Color(accent2)
  const tmpC = new THREE.Color()

  const baseRing = createAdditiveRing(2.35, 0.035, accent, 0.7, 1.8)
  baseRing.rotation.x = Math.PI / 2
  baseRing.position.y = -1.55
  g.add(baseRing)
  const topRing = createAdditiveRing(1.9, 0.022, accent2, 0.45, 1.6)
  topRing.rotation.x = Math.PI / 2
  topRing.position.y = 0.9
  g.add(topRing)

  const coreMat = createEnergyCoreMaterial({ core: '#fff0f8', mid: accent, edge: accent2, amp: 0.26 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 2), coreMat)
  g.add(core)
  const glow = makeGlowSprite(accent, 5.0, 0.4, 2.6)
  g.add(glow)
  const wave = createAdditiveRing(1.45, 0.03, accent2, 0.6, 1.8)
  wave.rotation.x = 1.15
  g.add(wave)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      for (let i = 0; i < BARS; i++) {
        const a = (i / BARS) * Math.PI * 2
        const boost = 0.4 + 0.55 * active
        const h =
          0.35 +
          boost *
            (0.55 + 0.55 * Math.sin(t * 2.3 + i * 0.62) * Math.sin(t * 1.1 + i * 0.21)) *
            (0.8 + 0.35 * Math.sin(t * 0.7 + i * 0.35))
        const hh = Math.max(0.2, h)
        dummy.position.set(Math.cos(a) * 2.1, -1.5 + hh / 2, Math.sin(a) * 2.1)
        dummy.rotation.set(0, -a, 0)
        dummy.scale.set(1, hh, 1)
        dummy.updateMatrix()
        bars.setMatrixAt(i, dummy.matrix)
        tmpC.copy(colA).lerp(colB, (hh - 0.3) / 1.4).multiplyScalar(1.15)
        bars.setColorAt(i, tmpC)
      }
      bars.instanceMatrix.needsUpdate = true
      if (bars.instanceColor) bars.instanceColor.needsUpdate = true
      baseRing.rotation.z = t * 0.25
      topRing.rotation.z = -t * 0.18
      topRing.position.y = 0.9 + Math.sin(t * 1.3) * 0.15
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.65 + active * 0.35 + 0.08 * Math.sin(t * 3)
      core.rotation.y = t * 0.4
      wave.rotation.z = t * 0.4
      wave.scale.setScalar(1 + 0.08 * Math.sin(t * 2.1))
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.22 + active * 0.22
      void dt
    },
  }
}

/* ── 06 · Kinetic (expériences interactives) ─────────────────── */
function buildKinetic(accent: string, accent2: string, high: boolean): BuiltArtifact {
  const g = new THREE.Group()
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 2.6, 10), makeMetal(0x243a44, 0.3, 0.92))
  stem.position.y = -0.5
  g.add(stem)
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 0.12, 32), makeMetal(0x11282e, 0.36, 0.9))
  foot.position.y = -1.85
  g.add(foot)
  const footRing = createAdditiveRing(1.0, 0.03, accent, 0.8, 1.8)
  footRing.rotation.x = Math.PI / 2
  footRing.position.y = -1.78
  g.add(footRing)

  const rings: Array<{ pivot: THREE.Group; spin: THREE.Group; speed: number; axis: 'x' | 'y' | 'z' }> = []
  const defs = [
    { r: 1.45, color: accent, speed: 0.55, axis: 'x' as const, tube: 0.07 },
    { r: 1.92, color: accent2, speed: -0.4, axis: 'y' as const, tube: 0.06 },
    { r: 2.38, color: accent, speed: 0.3, axis: 'z' as const, tube: 0.05 },
  ]
  const satSpheres: THREE.Mesh[] = []
  defs.forEach((d, i) => {
    const pivot = new THREE.Group()
    pivot.rotation.set(i === 0 ? 0.4 : i === 1 ? -0.5 : 0.2, i === 1 ? 0.6 : 0.1, 0)
    g.add(pivot)
    const spin = new THREE.Group()
    pivot.add(spin)
    const torus = new THREE.Mesh(new THREE.TorusGeometry(d.r, d.tube, 8, 120), makeMetal(0x2a4650, 0.28, 0.92))
    spin.add(torus)
    const glowRing = createAdditiveRing(d.r, 0.022, d.color, 0.75, 1.9)
    glowRing.scale.setScalar(1.04)
    spin.add(glowRing)
    // sphères en orbite sur l'anneau
    for (let s = 0; s < 2; s++) {
      const sat = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), makeEmissive(d.color, 2.2))
      const a = s * Math.PI
      sat.position.set(Math.cos(a) * d.r, Math.sin(a) * d.r, 0)
      spin.add(sat)
      satSpheres.push(sat)
    }
    rings.push({ pivot, spin, speed: d.speed, axis: d.axis })
  })

  const coreMat = createEnergyCoreMaterial({ core: '#f0fbff', mid: accent, edge: accent2, amp: 0.28 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, high ? 3 : 2), coreMat)
  core.position.y = 0.25
  g.add(core)
  const glow = makeGlowSprite(accent, 4.8, 0.38, 2.6)
  glow.position.y = 0.25
  g.add(glow)
  const parts = createOrbitParticles({
    count: high ? 70 : 34,
    rMin: 1.4,
    rMax: 3.2,
    yMin: -1.8,
    yMax: 1.8,
    colorA: accent,
    colorB: accent2,
    size: 0.85,
    speed: 0.4,
    opacity: 0.55,
    wobble: 0.6,
  })
  parts.points.position.y = 0.2
  g.add(parts.points)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      rings.forEach((r) => {
        if (r.axis === 'x') r.spin.rotation.x += dt * r.speed * (0.8 + active * 0.5)
        else if (r.axis === 'y') r.spin.rotation.y += dt * r.speed * (0.8 + active * 0.5)
        else r.spin.rotation.z += dt * r.speed * (0.8 + active * 0.5)
      })
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.7 + active * 0.35 + 0.08 * Math.sin(t * 2.3)
      core.rotation.y = t * 0.5
      core.position.y = 0.25 + Math.sin(t * 1.2) * 0.1
      glow.position.y = core.position.y
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.22 + active * 0.22
      parts.uniforms.uTime.value = t
      parts.uniforms.uOpacity.value = 0.24 + active * 0.36
      void satSpheres
    },
  }
}

const BUILDERS: Record<LabArtifactKind, (a: string, b: string, high: boolean) => BuiltArtifact> = {
  runes: buildRunes,
  tank: buildTank,
  board: buildBoard,
  neural: buildNeural,
  equalizer: buildEqualizer,
  kinetic: buildKinetic,
}

const PODS: PodDef[] = [
  { accent: '#ffc857', accent2: '#46e6ff', kind: 'runes', side: 'right' },
  { accent: '#ff6b5e', accent2: '#46e6ff', kind: 'tank', side: 'left' },
  { accent: '#ff8a3c', accent2: '#3ee6c4', kind: 'board', side: 'right' },
  { accent: '#8a6cff', accent2: '#46e6ff', kind: 'neural', side: 'left' },
  { accent: '#ff4fa3', accent2: '#ffc857', kind: 'equalizer', side: 'right' },
  { accent: '#46e6ff', accent2: '#ff7a59', kind: 'kinetic', side: 'left' },
]

export function createLaboratoryZone(quality: Quality): Zone {
  const group = new THREE.Group()
  const high = quality === 'high'
  const COUNT = PODS.length

  group.add(new THREE.AmbientLight(0x12383a, 0.8))
  const key = new THREE.PointLight(0x3ee6c4, 300, 60, 1.6)
  key.position.set(0, 7, 9)
  const gold = new THREE.PointLight(0xffc857, 180, 50, 1.7)
  gold.position.set(-7, -3, 6)
  const spot = new THREE.PointLight(0xffc857, 180, 36, 1.8)
  spot.position.set(0, 4, 8)
  group.add(key, gold, spot)

  const pods: Array<{
    pos: THREE.Vector3
    holder: THREE.Group
    built: BuiltArtifact
    def: PodDef
    phase: number
  }> = []

  PODS.forEach((def, k) => {
    const pos = V3((k - 2.5) * 7.6, (k % 2 === 0 ? 0.25 : -0.2), -Math.sin((k / (COUNT - 1)) * Math.PI) * 5.2)
    const holder = new THREE.Group()
    holder.position.copy(pos)
    holder.add(makePod(def.accent, def.accent2))
    const built = BUILDERS[def.kind](def.accent, def.accent2, high)
    holder.add(built.group)
    group.add(holder)
    pods.push({ pos, holder, built, def, phase: k * 1.1 })
  })

  const dust = createOrbitParticles({
    count: high ? 180 : 80,
    rMin: 5,
    rMax: 28,
    yMin: -7,
    yMax: 9,
    colorA: '#3ee6c4',
    colorB: '#ffc857',
    size: 1.0,
    speed: 0.13,
    opacity: 0.45,
    wobble: 1.5,
    flat: true,
  })
  dust.points.position.set(0, 1, -5)
  group.add(dust.points)

  const targetColor = new THREE.Color()
  const tmpColor = new THREE.Color()

  const update = (ctx: UpdateContext) => {
    const { time, dt, u } = ctx
    const s = clamp(u, 0, 0.99999) * COUNT
    let cur = Math.min(COUNT - 1, Math.floor(s))
    let effS = s
    if (cur < COUNT - 1) {
      const f = s - cur
      if (f > 0.7) {
        const tr = smootherstep(0.7, 0.98, f)
        effS = cur + tr
        if (tr > 0.5) cur = cur + 1
      }
    }
    pods.forEach((pod, k) => {
      const dist = Math.abs(effS - k)
      const vis = 1 - smoothstep(0.56, 1.06, dist)
      const active = clamp(1 - dist * 1.1)
      pod.holder.visible = vis > 0.002
      pod.holder.scale.setScalar(vis > 0.002 ? 0.66 + 0.34 * vis : 0.001)
      pod.holder.position.y = pod.pos.y + Math.sin(time * 0.7 + pod.phase) * 0.1 + (1 - vis) * -0.5
      pod.built.update(time, dt, active)
      for (const gl of pod.built.glows) gl.lookAt(ctx.cameraPos)
    })
    const a = pods[cur]
    if (a) {
      spot.position.x = lerp(spot.position.x, a.pos.x, 1 - Math.exp(-4 * dt))
      spot.position.z = lerp(spot.position.z, a.pos.z + 6.5, 1 - Math.exp(-4 * dt))
      targetColor.set(a.def.accent)
      spot.color.lerp(tmpColor.copy(targetColor), 1 - Math.exp(-3 * dt))
    }
    dust.uniforms.uTime.value = time
    dust.uniforms.uOpacity.value = 0.24 + 0.14 * Math.sin(time * 0.8)
    gold.intensity = 150 + 45 * Math.sin(time * 1.0)
  }

  const D = 15.0
  const rawPose = (k: number, localF: number) => {
    const pod = pods[k]
    const dir = pod.def.side === 'right' ? 1 : -1
    const yaw = -0.16 * dir + clamp(localF / 0.7, 0, 1) * 0.32 * dir
    const pos = pod.pos.clone().add(V3(Math.sin(yaw) * D, 1.65, Math.cos(yaw) * D))
    const look = pod.pos.clone().add(V3(0, 0.15, 0))
    const shiftX = pod.def.side === 'right' ? 0.37 : -0.37
    return { pos, look, shiftX }
  }

  const camera = (u: number, view: ViewInfo): CameraPose => {
    const s = clamp(u, 0, 0.99999) * COUNT
    const k = Math.min(COUNT - 1, Math.floor(s))
    const f = s - k
    const a = rawPose(k, Math.min(f, 0.7))
    let pos = a.pos.clone()
    let look = a.look.clone()
    let shiftX = a.shiftX
    let fov = 46
    if (k < COUNT - 1) {
      const tr = smootherstep(0.7, 0.98, f)
      if (tr > 0) {
        const b = rawPose(k + 1, 0)
        pos = a.pos.clone().lerp(b.pos, tr)
        look = a.look.clone().lerp(b.look, tr)
        shiftX = lerp(a.shiftX, b.shiftX, tr)
        pos.y += Math.sin(Math.PI * tr) * 1.5
        fov += Math.sin(Math.PI * tr) * 4
      }
    }
    return frameForView(pos, look, fov, view, {
      shiftX,
      shiftY: 0,
      narrowPull: 1.6,
      narrowShiftX: 0,
      narrowShiftY: 0.3,
    })
  }

  return {
    group,
    palette: { deep: '#031012', a: '#0c4a55', b: '#3ee6c4', c: '#ffc857' },
    update,
    camera,
    dispose: () => disposeObject(group),
  }
}
