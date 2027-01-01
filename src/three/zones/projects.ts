import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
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
import { edgeLines, glowSegments } from './util'
import type { ArtifactKind } from '../../experience/content'

interface ArtifactDef {
  accent: string
  accent2: string
  kind: ArtifactKind
}

interface ArtifactBuilt {
  group: THREE.Group
  update: (t: number, dt: number, active: number) => void
  /** l'objet peut contenir des sprites à orienter vers la caméra */
  glows: THREE.Mesh[]
  dispose?: () => void
}

function disposeTextures(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mat = (obj as THREE.Mesh).material
    const mats = Array.isArray(mat) ? mat : mat ? [mat] : []
    for (const m of mats) {
      for (const value of Object.values(m)) {
        if (value instanceof THREE.Texture) value.dispose()
      }
    }
  })
}

function makeAlcove(accent: string, accent2: string) {
  const g = new THREE.Group()
  // socle
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.22, 44), makeMetal(0x1a1230, 0.34, 0.9))
  base.position.y = -2.7
  g.add(base)
  const r1 = createAdditiveRing(3.35, 0.04, accent, 0.85, 1.9)
  r1.rotation.x = Math.PI / 2
  r1.position.y = -2.55
  g.add(r1)
  const r2 = createAdditiveRing(2.55, 0.02, accent2, 0.45, 1.6)
  r2.rotation.x = Math.PI / 2
  r2.position.y = -2.54
  g.add(r2)

  // arche verticale (demi-anneau) derrière l'artefact
  const arcMat = new THREE.MeshStandardMaterial({ color: 0x241a40, roughness: 0.3, metalness: 0.92, envMapIntensity: 1.3 })
  const arc = new THREE.Mesh(new THREE.TorusGeometry(4.05, 0.09, 8, 120, Math.PI), arcMat)
  arc.position.set(0, 0.2, -1.9)
  arc.rotation.z = 0
  g.add(arc)
  const arcGlow = createAdditiveRing2(4.05, 0.035, accent, 0.75, 1.9, Math.PI)
  arcGlow.position.set(0, 0.2, -1.86)
  g.add(arcGlow)
  const arcGlow2 = createAdditiveRing2(3.75, 0.02, accent2, 0.45, 1.6, Math.PI * 0.72)
  arcGlow2.position.set(0, 0.2, -1.82)
  arcGlow2.rotation.z = Math.PI * 0.14
  g.add(arcGlow2)

  // montants verticaux fins
  for (const sx of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.2, 0.12), arcMat)
    post.position.set(sx * 4.05, -0.85, -1.9)
    g.add(post)
  }
  return g
}

function createAdditiveRing2(
  radius: number,
  tube: number,
  color: string,
  opacity: number,
  mult: number,
  arc = Math.PI * 2,
): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mat.color.set(color).multiplyScalar(mult)
  return new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 140, arc), mat)
}

/* ── 01 · Beam — phare & rayons ──────────────────────────────── */
function buildBeam(accent: string, accent2: string, high: boolean): ArtifactBuilt {
  const g = new THREE.Group()

  // cercle central violet
  const coreMat = createEnergyCoreMaterial({ core: '#f5edff', mid: accent, edge: '#2a1058', amp: 0.18 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.86, high ? 3 : 2), coreMat)
  g.add(core)
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.17, 12, high ? 72 : 48),
    makeMetal(0x35216b, 0.26, 0.94),
  )
  g.add(ring)
  const ringGlow = createAdditiveRing(1.28, 0.035, accent, 0.8, 1.9)
  g.add(ringGlow)
  const glow = makeGlowSprite(accent, 6, 0.42, 2.7)
  g.add(glow)

  // six rayons : trois à droite, trois à gauche, espacés de 30°
  const beamGroup = new THREE.Group()
  g.add(beamGroup)
  const beamGeo = new RoundedBoxGeometry(2.55, 0.36, 0.26, high ? 4 : 2, 0.17)
  const angles = [-Math.PI / 6, 0, Math.PI / 6, (5 * Math.PI) / 6, Math.PI, (7 * Math.PI) / 6]
  const beams: Array<{
    mesh: THREE.Mesh
    halo: THREE.Mesh
    mat: THREE.MeshBasicMaterial
    haloMat: THREE.MeshBasicMaterial
    phase: number
  }> = []
  angles.forEach((angle, i) => {
    const beamColor = new THREE.Color(accent).lerp(new THREE.Color(accent2), i % 2 === 0 ? 0.12 : 0.28)
    const mat = new THREE.MeshBasicMaterial({
      color: beamColor.multiplyScalar(1.9),
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(beamGeo, mat)
    mesh.position.set(1.05 + 2.55 / 2, 0, 0)

    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accent).multiplyScalar(1.15),
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 1.05), haloMat)
    halo.position.set(1.05 + 3.15 / 2, 0, -0.03)

    const arm = new THREE.Group()
    arm.rotation.z = angle
    arm.add(halo, mesh)
    beamGroup.add(arm)
    beams.push({ mesh, halo, mat, haloMat, phase: i * 0.55 })
  })

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.7 + active * 0.35
      core.rotation.y += dt * 0.35
      core.rotation.x = Math.sin(t * 0.4) * 0.18
      ring.rotation.z = -t * 0.15
      ringGlow.rotation.z = t * 0.22
      beamGroup.rotation.z = Math.sin(t * 0.3) * 0.035
      beams.forEach((b) => {
        const wave = 0.5 + 0.5 * Math.sin(t * 2.1 + b.phase)
        b.mat.opacity = (0.5 + 0.35 * wave) * (0.55 + 0.45 * active)
        b.haloMat.opacity = (0.08 + 0.12 * wave) * (0.45 + 0.55 * active)
        const scale = 0.94 + 0.09 * wave
        b.mesh.scale.x = scale
        b.mesh.position.x = 1.05 + (2.55 * scale) / 2
        const haloScale = 0.92 + 0.14 * wave
        b.halo.scale.x = haloScale
        b.halo.position.x = 1.05 + (3.15 * haloScale) / 2
      })
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.24 + active * 0.24
    },
  }
}

/* ── 02 · Nexus — réseau vivant ──────────────────────────────── */
function buildNexus(accent: string, accent2: string, high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const coreMat = createEnergyCoreMaterial({ core: '#fff0f8', mid: accent, edge: '#3a1058', amp: 0.22 })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, high ? 3 : 2), coreMat)
  g.add(core)
  const glow = makeGlowSprite(accent, 5.2, 0.45, 2.6)
  g.add(glow)

  const nodesGroup = new THREE.Group()
  g.add(nodesGroup)
  const N = 6
  const nodeGeo = new THREE.OctahedronGeometry(0.3, 0)
  const nodeMat = makeMetal(0x3a1b4a, 0.24, 0.92)
  const pts: THREE.Vector3[] = []
  const segPts: THREE.Vector3[] = []
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    const y = Math.sin(i * 2.1) * 1.25
    const p = V3(Math.cos(a) * 2.0, y, Math.sin(a) * 2.0)
    pts.push(p)
    const node = new THREE.Mesh(nodeGeo, nodeMat)
    node.position.copy(p)
    node.add(edgeLines(nodeGeo, accent, 0.95))
    nodesGroup.add(node)
    segPts.push(V3(0, 0, 0), p)
  }
  for (let i = 0; i < N; i++) {
    segPts.push(pts[i], pts[(i + 1) % N])
  }
  const links = glowSegments(segPts, accent, 0.55, 1.7)
  nodesGroup.add(links)
  const ringA = createAdditiveRing(2.0, 0.025, accent2, 0.6, 1.7)
  ringA.rotation.x = Math.PI / 2
  nodesGroup.add(ringA)
  const ringB = createAdditiveRing(1.35, 0.018, accent, 0.5, 1.6)
  ringB.rotation.set(0.9, 0.4, 0)
  g.add(ringB)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uIgnite.value = 0.7 + active * 0.35 + 0.08 * Math.sin(t * 2.2)
      core.rotation.y = t * 0.5
      core.rotation.x = t * 0.3
      nodesGroup.rotation.y += dt * (0.3 + active * 0.25)
      nodesGroup.rotation.x = Math.sin(t * 0.3) * 0.18
      ringB.rotation.z = t * 0.3
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.28 + active * 0.25
    },
  }
}

/* ── 02 · Prism — bouclier & rayons ──────────────────────────── */
function buildPrism(accent: string, accent2: string, _high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const crystalGeo = new THREE.OctahedronGeometry(1.2, 0)
  const crystal = new THREE.Mesh(crystalGeo, makeMetal(0x4a2a12, 0.18, 0.95))
  crystal.scale.set(1.3, 2.0, 0.72)
  crystal.add(edgeLines(crystalGeo, accent, 0.95))
  g.add(crystal)
  const innerMat = createEnergyCoreMaterial({ core: '#fff8e8', mid: accent2, edge: accent, amp: 0.2, opacity: 0.85 })
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), innerMat)
  inner.scale.set(1.1, 1.8, 0.5)
  g.add(inner)
  const glow = makeGlowSprite(accent2, 5.6, 0.4, 2.6)
  g.add(glow)

  const rays: Array<{ mesh: THREE.Mesh; base: number }> = []
  const rayColors = [accent, accent2, '#ff6b5e']
  rayColors.forEach((c, i) => {
    const mat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    mat.color.set(c).multiplyScalar(1.8)
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.08), mat)
    const ang = (i - 1) * 0.3
    ray.position.set(2.1 + Math.cos(ang) * 1.2, Math.sin(ang) * 1.9, 0)
    ray.rotation.z = ang
    g.add(ray)
    rays.push({ mesh: ray, base: ang })
  })

  const halo = createAdditiveRing(2.65, 0.028, accent, 0.65, 1.8)
  halo.rotation.x = 1.15
  g.add(halo)
  const halo2 = createAdditiveRing(3.0, 0.02, accent2, 0.45, 1.6)
  halo2.rotation.x = -0.8
  g.add(halo2)

  return {
    group: g,
    glows: [glow],
    update: (t, _dt, active) => {
      crystal.rotation.y = Math.sin(t * 0.45) * 0.5 + 0.25
      crystal.rotation.z = Math.sin(t * 0.35) * 0.08
      innerMat.uniforms.uTime.value = t
      innerMat.uniforms.uIgnite.value = 0.7 + active * 0.4
      inner.rotation.y = -t * 0.3
      rays.forEach((r, i) => {
        const m = r.mesh.material as THREE.MeshBasicMaterial
        r.mesh.scale.y = 0.7 + 0.5 * Math.abs(Math.sin(t * 1.4 + i * 1.3))
        m.opacity = (0.3 + 0.45 * Math.abs(Math.sin(t * 1.1 + i * 0.9))) * (0.45 + 0.55 * active)
      })
      halo.rotation.z = t * 0.3
      halo2.rotation.z = -t * 0.2
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.24 + active * 0.22
    },
  }
}

/* ── 03 · Grid — réseau d'énergie ────────────────────────────── */
function buildGrid(accent: string, accent2: string, _high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const plane = new THREE.Group()
  plane.rotation.set(-0.52, 0.28, 0.06)
  g.add(plane)

  const N = 5
  const S = 4.2
  const nodePts: THREE.Vector3[] = []
  const segPts: THREE.Vector3[] = []
  const nodePos: THREE.Vector3[] = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const x = (i / (N - 1) - 0.5) * S
      const z = (j / (N - 1) - 0.5) * S
      const y = 0.07 * Math.sin(i * 1.3 + j * 0.9)
      const p = V3(x, y, z)
      nodePos.push(p)
      nodePts.push(p)
      if (i < N - 1) segPts.push(p, V3((i + 1 - 0.5) * (S / (N - 1)), 0.07 * Math.sin((i + 1) * 1.3 + j * 0.9), z))
      if (j < N - 1) segPts.push(p, V3(x, 0.07 * Math.sin(i * 1.3 + (j + 1) * 0.9), (j + 1 - 0.5) * (S / (N - 1))))
    }
  }
  const lines = glowSegments(segPts, accent, 0.55, 1.7)
  plane.add(lines)
  const nodeGeo = new THREE.OctahedronGeometry(0.13, 0)
  const nodes = new THREE.InstancedMesh(nodeGeo, makeEmissive(accent, 2.0), nodePos.length)
  const dummy = new THREE.Object3D()
  nodePos.forEach((p, i) => {
    dummy.position.copy(p)
    dummy.scale.setScalar(i === 12 ? 1.6 : 1)
    dummy.updateMatrix()
    nodes.setMatrixAt(i, dummy.matrix)
  })
  nodes.instanceMatrix.needsUpdate = true
  plane.add(nodes)

  // tour centrale
  const tower = new THREE.Group()
  const towerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.2, 1.4, 6), makeMetal(0x3a2414, 0.3, 0.9))
  towerMesh.position.y = 0.7
  tower.add(towerMesh)
  const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), makeEmissive(accent2, 2.4))
  tip.position.y = 1.55
  tower.add(tip)
  const tipGlow = makeGlowSprite(accent2, 2.8, 0.55, 2.5)
  tipGlow.position.y = 1.55
  tower.add(tipGlow)
  tower.rotation.y = -0.28
  tower.rotation.x = 0.52
  plane.add(tower)

  // halo orbital
  const halo = createAdditiveRing(2.9, 0.03, accent, 0.6, 1.8)
  halo.rotation.x = 1.25
  halo.rotation.y = 0.3
  g.add(halo)
  const halo2 = createAdditiveRing(3.3, 0.02, accent2, 0.4, 1.6)
  halo2.rotation.x = 1.0
  halo2.rotation.y = -0.35
  g.add(halo2)
  const glow = makeGlowSprite(accent, 4.6, 0.3, 2.7)
  g.add(glow)

  return {
    group: g,
    glows: [glow, tipGlow],
    update: (t, _dt, active) => {
      plane.rotation.y = 0.28 + Math.sin(t * 0.35) * 0.16
      plane.rotation.x = -0.52 + Math.sin(t * 0.28) * 0.06
      ;(lines.material as THREE.LineBasicMaterial).opacity = 0.3 + 0.25 * active + 0.1 * Math.sin(t * 2.4)
      halo.rotation.z = t * 0.25
      halo2.rotation.z = -t * 0.17
      ;(tipGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = (0.35 + 0.3 * Math.abs(Math.sin(t * 2.0))) * (0.5 + 0.5 * active)
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.18 + active * 0.16
    },
  }
}

/* ── 04 · Vault — coffre & verrous ───────────────────────────── */
function buildVault(accent: string, accent2: string, _high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const pivot = new THREE.Group()
  g.add(pivot)

  // Modèle GLB « banque futuriste » pour Alphée Crédit Agricole
  let disposed = false
  let loadedModel: THREE.Object3D | null = null
  let cyanMat: THREE.MeshStandardMaterial | null = null
  const loader = new GLTFLoader()
  loader.load(
    '/models/credit_agricole_alphee.glb',
    (gltf) => {
      const model = gltf.scene
      if (disposed) {
        disposeObject(model)
        disposeTextures(model)
        return
      }
      loadedModel = model
      // Le modèle est modélisé en Z-up : on le redresse pour que la façade regarde +Z.
      model.rotation.x = -Math.PI / 2
      model.updateMatrixWorld(true)

      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh
        if (!mesh.isMesh) return
        const mat = mesh.material
        const mats = Array.isArray(mat) ? mat : [mat]
        for (const m of mats) {
          if (!(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) continue
          const std = m as THREE.MeshStandardMaterial
          std.envMapIntensity = 1.45
          if (std.name === 'Cyan energy lines') {
            std.emissiveIntensity = 2.1
            cyanMat = std
          } else if (std.name === 'Champagne gold') {
            std.roughness = 0.2
            std.metalness = 0.92
          } else if (std.name === 'Blue architectural glass') {
            std.envMapIntensity = 2.0
          }
          std.needsUpdate = true
        }
      })

      // Normalise l'échelle et pose le bâtiment sur le socle de l'alcôve.
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      const s = 4.3 / Math.max(size.x, 1e-3)
      model.scale.setScalar(s)
      model.position.set(-center.x * s, -2.1 - box.min.y * s, -center.z * s)
      pivot.add(model)
    },
    undefined,
    (err) => {
      console.warn('[projects] impossible de charger le modèle banque Alphée', err)
    },
  )

  const glow = makeGlowSprite(accent, 5.4, 0.35, 2.7)
  glow.position.z = 0.4
  g.add(glow)
  const halo = createAdditiveRing(3.1, 0.025, accent, 0.5, 1.7)
  halo.rotation.x = 1.15
  g.add(halo)
  const floorRing = createAdditiveRing(2.45, 0.032, accent2, 0.7, 1.8)
  floorRing.rotation.x = Math.PI / 2
  floorRing.position.y = -2.48
  g.add(floorRing)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      pivot.position.y = Math.sin(t * 0.9) * 0.06
      pivot.rotation.y = Math.sin(t * 0.28) * 0.12
      halo.rotation.z = t * 0.18
      floorRing.rotation.z += dt * (0.12 + active * 0.15)
      if (cyanMat) cyanMat.emissiveIntensity = 1.85 + 0.55 * Math.sin(t * 2.2) + active * 0.45
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.2 + active * 0.2
    },
    dispose: () => {
      disposed = true
      if (loadedModel) disposeTextures(loadedModel)
    },
  }
}

/* ── 05 · Delta — envol A380 / Air France ────────────────────── */
function buildDelta(accent: string, accent2: string, _high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const ship = new THREE.Group()
  ship.rotation.set(0.16, -0.62, -0.2)
  g.add(ship)

  // Modèle GLB Air France (Sketchfab, CC-BY-NC-SA-4.0)
  let disposed = false
  let loadedModel: THREE.Object3D | null = null
  const loader = new GLTFLoader()
  loader.load(
    '/models/airbus_a380.glb',
    (gltf) => {
      const model = gltf.scene
      if (disposed) {
        disposeObject(model)
        disposeTextures(model)
        return
      }
      loadedModel = model
      model.traverse((obj) => {
        const name = obj.name || ''
        // Une seule variante d'hélice (floue en vol) et train d'atterrissage rentré.
        if (/^prop[01]_(slow|still)/.test(name) || name.includes('_gear_')) obj.visible = false
        const mesh = obj as THREE.Mesh
        if (!mesh.isMesh) return
        const mat = mesh.material
        const mats = Array.isArray(mat) ? mat : [mat]
        for (const m of mats) {
          if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            const std = m as THREE.MeshStandardMaterial
            std.metalness = 0.18
            std.roughness = 0.46
            std.envMapIntensity = 1.35
            if (std.emissiveMap) std.emissiveIntensity = 1.5
            std.needsUpdate = true
          }
        }
      })

      // Normalise l'échelle (envergure ~5,2 unités) et centre le modèle sur son pivot.
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const center = box.getCenter(new THREE.Vector3())
      const s = 5.2 / Math.max(size.x, 1e-3)
      model.scale.setScalar(s)
      model.position.set(-center.x * s, -center.y * s, -center.z * s)
      ship.add(model)
    },
    undefined,
    (err) => {
      console.warn('[projects] impossible de charger le modèle avion Air France', err)
    },
  )

  // traînées des réacteurs (positions adaptées au modèle)
  const glows: THREE.Mesh[] = []
  for (const sx of [-1, 1]) {
    const eg = makeGlowSprite(accent2, 1.25, 0.55, 2.4)
    eg.position.set(sx * 0.88, -0.72, 0.56)
    ship.add(eg)
    glows.push(eg)
  }

  const rings: Array<{ mesh: THREE.Mesh; tx: number; speed: number }> = [
    { mesh: createAdditiveRing(2.6, 0.035, accent, 0.7, 1.9), tx: 1.2, speed: 0.3 },
    { mesh: createAdditiveRing(3.2, 0.026, accent2, 0.5, 1.7), tx: -0.9, speed: -0.22 },
    { mesh: createAdditiveRing(3.8, 0.018, accent, 0.35, 1.5), tx: 0.55, speed: 0.16 },
  ]
  rings.forEach((r) => {
    r.mesh.rotation.x = r.tx
    g.add(r.mesh)
  })
  const glow = makeGlowSprite(accent, 4.6, 0.28, 2.7)
  g.add(glow)

  return {
    group: g,
    glows: [glow, ...glows],
    update: (t, dt, active) => {
      ship.position.y = 0.15 + Math.sin(t * 1.1) * 0.16
      ship.rotation.z = -0.2 + Math.sin(t * 0.7) * 0.08
      ship.rotation.y = -0.62 + Math.sin(t * 0.45) * 0.16
      rings.forEach((r) => {
        r.mesh.rotation.z += dt * r.speed
        r.mesh.rotation.x = r.tx + Math.sin(t * 0.4) * 0.08
      })
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.18 + active * 0.18
      glows.forEach((eg, i) => {
        ;(eg.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.35 + 0.25 * Math.sin(t * 14 + i * 2)
      })
    },
    dispose: () => {
      disposed = true
      if (loadedModel) disposeTextures(loadedModel)
    },
  }
}

/* ── 06 · Archive — disques & dalles ─────────────────────────── */
function buildArchive(accent: string, accent2: string, _high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const stack = new THREE.Group()
  stack.rotation.y = -0.28
  g.add(stack)
  const radii = [1.62, 1.36, 1.08]
  const disks: THREE.Mesh[] = []
  radii.forEach((r, i) => {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.32, 48), makeMetal(0x2c2246, 0.3, 0.92))
    disk.rotation.x = Math.PI / 2
    disk.position.z = -i * 0.52
    stack.add(disk)
    disks.push(disk)
    const rim = createAdditiveRing(r + 0.06, 0.026, i % 2 === 0 ? accent : accent2, 0.8, 1.8)
    rim.position.z = -i * 0.52 + 0.18
    stack.add(rim)
    const groove = createAdditiveRing(r * 0.64, 0.014, i % 2 === 0 ? accent2 : accent, 0.4, 1.5)
    groove.position.z = -i * 0.52 + 0.18
    stack.add(groove)
  })
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 1.6, 20),
    createEnergyCoreMaterial({ core: '#f2ecff', mid: accent, edge: '#2a1a6e', amp: 0.1 }),
  )
  hub.rotation.x = Math.PI / 2
  hub.position.z = -0.4
  stack.add(hub)

  // dalles de données en orbite
  const slabRing = new THREE.Group()
  g.add(slabRing)
  const slabGeo = new RoundedBoxGeometry(1.25, 0.07, 0.78, 2, 0.04)
  const slabMat = makeMetal(0x2a2758, 0.25, 0.9)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    const slab = new THREE.Mesh(slabGeo, slabMat)
    slab.position.set(Math.cos(a) * 2.7, Math.sin(a) * 2.7, -0.45)
    slab.rotation.z = a + Math.PI / 2
    slab.rotation.y = -0.28
    slab.add(edgeLines(slabGeo, accent2, 0.85))
    slabRing.add(slab)
  }
  const ringOuter = createAdditiveRing(2.7, 0.02, accent2, 0.4, 1.6)
  ringOuter.position.z = -0.45
  g.add(ringOuter)
  const glow = makeGlowSprite(accent, 5.2, 0.38, 2.7)
  glow.position.z = 0.6
  g.add(glow)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      slabRing.rotation.z += dt * (0.25 + active * 0.2)
      stack.rotation.x = Math.sin(t * 0.4) * 0.08
      stack.rotation.y = -0.28 + Math.sin(t * 0.3) * 0.1
      disks.forEach((d, i) => {
        d.rotation.z = t * (i % 2 === 0 ? 0.12 : -0.09)
      })
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.22 + active * 0.2
      void dt
    },
  }
}

/* ── 07 · Loom — tissage ─────────────────────────────────────── */
function buildLoom(accent: string, accent2: string, high: boolean): ArtifactBuilt {
  const g = new THREE.Group()
  const p = 2
  const q = 3
  const knotGeo = new THREE.TorusKnotGeometry(1.55, 0.2, high ? 200 : 120, 18, p, q)
  const knot = new THREE.Mesh(knotGeo, makeMetal(0x15413f, 0.26, 0.94))
  g.add(knot)
  const wireMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accent2).multiplyScalar(1.55),
    wireframe: true,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const wire = new THREE.Mesh(knotGeo, wireMat)
  wire.scale.setScalar(1.05)
  g.add(wire)

  // fils de chaîne lumineux
  const threads = new THREE.Group()
  const threadGeos: THREE.BufferGeometry[] = []
  for (let i = 0; i < 7; i++) {
    const x = -2.4 + i * 0.8
    const pts: THREE.Vector3[] = []
    for (let j = 0; j <= 10; j++) {
      const y = 2.6 - j * 0.52
      pts.push(V3(x, y, Math.sin(j * 0.9 + i) * 0.45))
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts)
    threadGeos.push(geo)
    const mat = new THREE.LineBasicMaterial({
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    mat.color.set(i % 2 === 0 ? accent : accent2).multiplyScalar(1.5)
    threads.add(new THREE.Line(geo, mat))
  }
  g.add(threads)

  const parts = createOrbitParticles({
    count: high ? 80 : 40,
    rMin: 1.8,
    rMax: 3.6,
    yMin: -2.2,
    yMax: 2.2,
    colorA: accent,
    colorB: accent2,
    size: 0.9,
    speed: 0.5,
    opacity: 0.6,
    wobble: 0.6,
  })
  g.add(parts.points)
  const glow = makeGlowSprite(accent, 4.8, 0.32, 2.7)
  g.add(glow)

  return {
    group: g,
    glows: [glow],
    update: (t, dt, active) => {
      knot.rotation.y += dt * 0.35
      knot.rotation.x = Math.sin(t * 0.4) * 0.35
      wire.rotation.copy(knot.rotation)
      wire.rotation.y += 0.12
      threads.position.y = Math.sin(t * 0.8) * 0.15
      threads.rotation.y = Math.sin(t * 0.3) * 0.3
      parts.uniforms.uTime.value = t
      parts.uniforms.uOpacity.value = 0.25 + 0.4 * active
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.2 + active * 0.2
    },
  }
}

const BUILDERS: Record<ArtifactKind, (a: string, b: string, high: boolean) => ArtifactBuilt> = {
  beam: buildBeam,
  nexus: buildNexus,
  prism: buildPrism,
  grid: buildGrid,
  vault: buildVault,
  delta: buildDelta,
  archive: buildArchive,
  loom: buildLoom,
}

const ARTIFACTS: ArtifactDef[] = [
  { accent: '#a678ff', accent2: '#ffd98a', kind: 'beam' },
  { accent: '#ff4fa3', accent2: '#46e6ff', kind: 'nexus' },
  { accent: '#ff9a3d', accent2: '#ffd166', kind: 'prism' },
  { accent: '#46d8ff', accent2: '#ff8a3c', kind: 'grid' },
  { accent: '#ffd166', accent2: '#3ee6c4', kind: 'vault' },
  { accent: '#62b8ff', accent2: '#ff6b5e', kind: 'delta' },
  { accent: '#9b7bff', accent2: '#46e6ff', kind: 'archive' },
  { accent: '#3ee6c4', accent2: '#ffb454', kind: 'loom' },
]

export function createProjectsZone(quality: Quality): Zone {
  const group = new THREE.Group()
  const high = quality === 'high'
  const COUNT = ARTIFACTS.length

  group.add(new THREE.AmbientLight(0x3a1a52, 0.75))
  const key = new THREE.PointLight(0xff4fa3, 320, 45, 1.7)
  key.position.set(0, 4, 10)
  const fill = new THREE.PointLight(0x46a6ff, 220, 45, 1.7)
  fill.position.set(-6, -3, 12)
  const spot = new THREE.PointLight(0xff4fa3, 190, 34, 1.8)
  group.add(key, fill, spot)

  const exhibits: Array<{
    pos: THREE.Vector3
    holder: THREE.Group
    built: ArtifactBuilt
    accent: string
    phase: number
  }> = []

  ARTIFACTS.forEach((def, k) => {
    const pos = V3((k - (COUNT - 1) / 2) * 8.9, 0.25 * Math.sin(k * 1.7), -k * 2.1)
    const holder = new THREE.Group()
    holder.position.copy(pos)
    holder.add(makeAlcove(def.accent, def.accent2))
    const built = BUILDERS[def.kind](def.accent, def.accent2, high)
    holder.add(built.group)
    group.add(holder)
    exhibits.push({ pos, holder, built, accent: def.accent, phase: k * 0.9 })
  })

  // poussière & balises d'archive en arrière-plan
  const dust = createOrbitParticles({
    count: high ? 200 : 90,
    rMin: 6,
    rMax: 30,
    yMin: -8,
    yMax: 10,
    colorA: '#ff4fa3',
    colorB: '#46e6ff',
    size: 1.0,
    speed: 0.12,
    opacity: 0.45,
    wobble: 1.6,
    flat: true,
  })
  dust.points.position.set(0, 1, -6)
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

    exhibits.forEach((ex, k) => {
      const dist = Math.abs(effS - k)
      const vis = 1 - smoothstep(0.52, 1.02, dist)
      const active = clamp(1 - dist)
      ex.holder.visible = vis > 0.002
      const sc = vis > 0.002 ? 0.62 + 0.38 * vis : 0.001
      ex.holder.scale.setScalar(sc)
      ex.holder.position.y = ex.pos.y + Math.sin(time * 0.6 + ex.phase) * 0.12 + (1 - vis) * -0.6
      ex.built.update(time, dt, active)
      for (const gl of ex.built.glows) gl.lookAt(ctx.cameraPos)
      // l'artefact s'oriente légèrement vers la caméra pour rester lisible
      ex.holder.rotation.y = Math.sin(time * 0.25 + k) * 0.05
    })

    // lumière mobile qui épouse l'artefact courant
    const a = exhibits[cur]
    if (a) {
      const nextPos = a.pos.clone()
      spot.position.x = lerp(spot.position.x, nextPos.x, 1 - Math.exp(-4 * dt))
      spot.position.y = 3.6
      spot.position.z = lerp(spot.position.z, nextPos.z + 6.5, 1 - Math.exp(-4 * dt))
      targetColor.set(a.accent)
      spot.color.lerp(tmpColor.copy(targetColor), 1 - Math.exp(-3 * dt))
    }
    dust.uniforms.uTime.value = time
    dust.uniforms.uOpacity.value = 0.26 + 0.14 * Math.sin(time * 0.7)
    fill.intensity = 170 + 50 * Math.sin(time * 0.9)
  }

  const D = 15.6
  const rawPose = (k: number, localF: number) => {
    const ex = exhibits[k]
    const yaw = -0.27 + clamp(localF / 0.7, 0, 1) * 0.54
    const pos = ex.pos.clone().add(V3(Math.sin(yaw) * D, 1.55, Math.cos(yaw) * D))
    const look = ex.pos.clone().add(V3(0, 0.1, 0))
    return { pos, look }
  }

  const camera = (u: number, view: ViewInfo): CameraPose => {
    const s = clamp(u, 0, 0.99999) * COUNT
    const k = Math.min(COUNT - 1, Math.floor(s))
    const f = s - k
    const a = rawPose(k, Math.min(f, 0.7))
    let pos = a.pos.clone()
    let look = a.look.clone()
    let fov = 46
    if (k < COUNT - 1) {
      const tr = smootherstep(0.7, 0.98, f)
      if (tr > 0) {
        const b = rawPose(k + 1, 0)
        pos = a.pos.clone().lerp(b.pos, tr)
        look = a.look.clone().lerp(b.look, tr)
        pos.y += Math.sin(Math.PI * tr) * 1.6
        fov += Math.sin(Math.PI * tr) * 4
      }
    }
    return frameForView(pos, look, fov, view, {
      shiftX: 0.36,
      shiftY: 0,
      narrowPull: 1.6,
      narrowShiftX: 0,
      narrowShiftY: 0.3,
    })
  }

  return {
    group,
    palette: { deep: '#0b0413', a: '#5b1a7a', b: '#ff4fa3', c: '#46e6ff' },
    update,
    camera,
    dispose: () => {
      for (const ex of exhibits) ex.built.dispose?.()
      disposeObject(group)
    },
  }
}

