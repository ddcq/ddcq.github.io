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
function buildPrism(accent: string, accent2: string, high: boolean): ArtifactBuilt {
  const g = new THREE.Group()

  // ── Maison traditionnelle fracturée, version néon futuriste ──
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x27344e,
    roughness: 0.42,
    metalness: 0.68,
    envMapIntensity: 1.25,
  })
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x1b2740,
    roughness: 0.32,
    metalness: 0.78,
    envMapIntensity: 1.3,
  })
  const trimMat = makeMetal(0x0d1424, 0.26, 0.94)
  const shutterMat = new THREE.MeshStandardMaterial({
    color: 0x1d3958,
    roughness: 0.44,
    metalness: 0.52,
    envMapIntensity: 1.15,
  })
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x332b3f,
    roughness: 0.48,
    metalness: 0.5,
    envMapIntensity: 1.0,
  })
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x131b2c,
    roughness: 0.62,
    metalness: 0.45,
    envMapIntensity: 0.95,
  })
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9fe9ff,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.32,
    envMapIntensity: 2.1,
    depthWrite: false,
  })
  const warmMat = new THREE.MeshStandardMaterial({
    color: 0xffe2ae,
    emissive: accent2,
    emissiveIntensity: 1.0,
    roughness: 0.28,
    metalness: 0.05,
  })
  const crackMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.4,
    roughness: 0.24,
    metalness: 0.2,
  })
  const particleMat = new THREE.MeshStandardMaterial({
    color: 0xfff2c8,
    emissive: accent2,
    emissiveIntensity: 1.8,
    roughness: 0.1,
    metalness: 0.1,
  })

  const fractureNoise = (y: number, z: number) =>
    Math.sin(y * 2.4 + z * 1.1) * 0.16 +
    Math.cos(z * 2.9 - y * 1.6) * 0.12 +
    Math.sin((y + z) * 4.5) * 0.06

  const createWindow = (width: number, height: number) => {
    const win = new THREE.Group()
    const glowPane = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.04, height - 0.04), warmMat)
    glowPane.position.z = -0.015
    win.add(glowPane)
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.03), glassMat)
    glassPane.position.z = 0.01
    win.add(glassPane)

    const t = 0.085
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, t, 0.12), trimMat)
    topBar.position.y = height / 2 + t / 2
    win.add(topBar)
    const bottomSill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.28, 0.12, 0.24), baseMat)
    bottomSill.position.set(0, -height / 2 - 0.06, 0.05)
    win.add(bottomSill)
    for (const sx of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(t, height, 0.12), trimMat)
      bar.position.x = sx * (width / 2 + t / 2)
      win.add(bar)
    }
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, height, 0.06), trimMat)
    vBar.position.z = 0.025
    win.add(vBar)
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.045, 0.06), trimMat)
    hBar.position.z = 0.025
    win.add(hBar)

    const shutterW = width * 0.46
    for (const ss of [-1, 1]) {
      const shutter = new THREE.Group()
      const body = new THREE.Mesh(new THREE.BoxGeometry(shutterW, height + 0.04, 0.055), shutterMat)
      shutter.add(body)
      for (let i = 0; i < 4; i++) {
        const sy = -height / 2 + 0.16 + i * ((height - 0.32) / 3)
        const slat = new THREE.Mesh(new THREE.BoxGeometry(shutterW - 0.05, 0.04, 0.075), shutterMat)
        slat.position.y = sy
        shutter.add(slat)
      }
      shutter.position.set(ss * (width / 2 + t + shutterW / 2 + 0.025), 0, 0.07)
      shutter.rotation.y = ss * 0.15
      win.add(shutter)
    }
    return win
  }

  const houseRoot = new THREE.Group()
  houseRoot.scale.setScalar(0.64)
  houseRoot.position.y = -2.15
  g.add(houseRoot)

  const buildHalf = (side: number) => {
    const half = new THREE.Group()
    const w = 3.2
    const h = 3.0
    const d = 4.6
    const roofPeakH = 1.65
    const seg = high ? 14 : 8

    const geo = new THREE.BoxGeometry(w, h, d, seg, seg, seg)
    geo.translate(side * (w / 2), h / 2, 0)
    const pos = geo.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      if (Math.abs(v.x) < 0.48) {
        const factor = 1 - Math.abs(v.x) / 0.48
        v.x += fractureNoise(v.y, v.z) * factor
        v.y += Math.sin(v.z * 3.0 + side * 0.6) * 0.03 * factor
        v.z += Math.cos(v.y * 2.6 - side * 0.6) * 0.03 * factor
        pos.setXYZ(i, v.x, v.y, v.z)
      }
    }
    geo.computeVertexNormals()

    const nonIndexed = geo.toNonIndexed()
    const nPos = nonIndexed.attributes.position
    const a = new THREE.Vector3()
    const b = new THREE.Vector3()
    const c = new THREE.Vector3()
    const triCenter = new THREE.Vector3()
    const cb = new THREE.Vector3()
    const ab = new THREE.Vector3()
    const wallVerts: number[] = []
    const crackVerts: number[] = []
    for (let i = 0; i < nPos.count; i += 3) {
      a.fromBufferAttribute(nPos, i)
      b.fromBufferAttribute(nPos, i + 1)
      c.fromBufferAttribute(nPos, i + 2)
      triCenter.addVectors(a, b).add(c).multiplyScalar(1 / 3)
      cb.subVectors(c, b)
      ab.subVectors(a, b)
      cb.cross(ab).normalize()
      const isCrack = Math.abs(triCenter.x) < 0.52 && Math.abs(cb.x) > 0.35
      const target = isCrack ? crackVerts : wallVerts
      for (let k = 0; k < 3; k++) {
        target.push(nPos.getX(i + k), nPos.getY(i + k), nPos.getZ(i + k))
      }
    }
    geo.dispose()
    nonIndexed.dispose()

    const wallGeo = new THREE.BufferGeometry()
    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallVerts, 3))
    wallGeo.computeVertexNormals()
    half.add(new THREE.Mesh(wallGeo, wallMat))

    if (crackVerts.length > 0) {
      const crackGeo = new THREE.BufferGeometry()
      crackGeo.setAttribute('position', new THREE.Float32BufferAttribute(crackVerts, 3))
      crackGeo.computeVertexNormals()
      half.add(new THREE.Mesh(crackGeo, crackMat))
    }

    // soubassement
    const baseGeo = new THREE.BoxGeometry(w + 0.08, 0.44, d + 0.08)
    baseGeo.translate(side * (w / 2), 0.22, 0)
    half.add(new THREE.Mesh(baseGeo, baseMat))

    // pignon
    const gableShape = new THREE.Shape()
    gableShape.moveTo(-d / 2, 0)
    gableShape.lineTo(0, roofPeakH)
    gableShape.lineTo(d / 2, 0)
    gableShape.closePath()
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: w, bevelEnabled: false })
    gableGeo.rotateY(Math.PI / 2)
    gableGeo.translate(side < 0 ? -w : 0, h, 0)
    half.add(new THREE.Mesh(gableGeo, wallMat))

    // toit à deux versants
    const halfSpan = d / 2 + 0.48
    const slopeLen = Math.hypot(halfSpan, roofPeakH + 0.14)
    const slopeAngle = Math.atan2(roofPeakH + 0.14, halfSpan)
    const roofLen = w + 0.36
    for (const zSide of [-1, 1]) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.2, slopeLen), roofMat)
      slope.position.set(
        side * (roofLen / 2 - 0.06),
        h + roofPeakH - (roofPeakH + 0.14) / 2 + 0.06,
        zSide * (halfSpan / 2),
      )
      slope.rotation.x = zSide * slopeAngle
      half.add(slope)
    }
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.18, 0.22), trimMat)
    ridge.position.set(side * (roofLen / 2 - 0.06), h + roofPeakH + 0.08, 0)
    half.add(ridge)

    // cheminée
    if (side < 0) {
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.2, 0.68), baseMat)
      chimney.position.set(-2.0, h + roofPeakH - 0.18, -0.75)
      half.add(chimney)
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.84), trimMat)
      cap.position.set(-2.0, h + roofPeakH + 0.45, -0.75)
      half.add(cap)
    }

    const winZ = d / 2 + 0.02
    if (side < 0) {
      const frontWin = createWindow(1.16, 1.38)
      frontWin.position.set(side * 1.8, 1.65, winZ)
      half.add(frontWin)
    }
    const sideWin = createWindow(1.1, 1.24)
    sideWin.rotation.y = side * (Math.PI / 2)
    sideWin.position.set(side * (w + 0.02), 1.65, 0)
    half.add(sideWin)

    if (side > 0) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.28, 0.14), trimMat)
      frame.position.set(0.65, 1.14, winZ)
      half.add(frame)
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.16, 0.16), doorMat)
      door.position.set(0.65, 1.08, winZ + 0.01)
      half.add(door)
      const transom = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.18), warmMat)
      transom.position.set(0.65, 1.78, winZ + 0.02)
      half.add(transom)
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), warmMat)
      handle.position.set(0.32, 1.08, winZ + 0.12)
      half.add(handle)
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.68), baseMat)
      step.position.set(0.65, 0.11, winZ + 0.34)
      half.add(step)
      const awning = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.72), roofMat)
      awning.position.set(0.65, 2.48, winZ + 0.32)
      awning.rotation.x = 0.28
      half.add(awning)
    }
    return half
  }

  const halfLeft = buildHalf(-1)
  const halfRight = buildHalf(1)
  houseRoot.add(halfLeft, halfRight)

  // Particules énergétiques dans la faille
  const PARTICLE_COUNT = high ? 70 : 36
  const particleGeo = new THREE.IcosahedronGeometry(0.045, 0)
  const particles = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_COUNT)
  particles.frustumCulled = false
  houseRoot.add(particles)
  const particleMeta = Array.from({ length: PARTICLE_COUNT }, () => ({
    baseX: (Math.random() - 0.5) * 0.32,
    baseY: 0.25 + Math.random() * 4.3,
    baseZ: (Math.random() - 0.5) * 4.4,
    scale: 0.45 + Math.random() * 1.05,
    speed: 0.7 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2,
    ampY: 0.08 + Math.random() * 0.16,
    ampX: 0.03 + Math.random() * 0.07,
  }))
  const particleDummy = new THREE.Object3D()

  // Lumières néon dans la fracture et lumière chaude des fenêtres
  const crackLightA = new THREE.PointLight(accent, 6, 8, 1.8)
  crackLightA.position.set(0, 1.2, 0.4)
  houseRoot.add(crackLightA)
  const crackLightB = new THREE.PointLight(accent2, 5, 7, 1.8)
  crackLightB.position.set(0, 3.0, -0.2)
  houseRoot.add(crackLightB)
  const windowLight = new THREE.PointLight(accent2, 5, 8, 1.8)
  windowLight.position.set(0, 1.7, 3.1)
  houseRoot.add(windowLight)

  const glow = makeGlowSprite(accent, 4.2, 0.22, 2.7)
  glow.position.y = -0.35
  g.add(glow)
  const warmGlow = makeGlowSprite(accent2, 2.0, 0.24, 2.4)
  warmGlow.position.set(0, -1.0, 1.35)
  g.add(warmGlow)

  const halo = createAdditiveRing(2.8, 0.028, accent, 0.42, 1.8)
  halo.rotation.x = 1.15
  g.add(halo)
  const halo2 = createAdditiveRing(3.15, 0.02, accent2, 0.3, 1.6)
  halo2.rotation.x = -0.8
  g.add(halo2)

  return {
    group: g,
    glows: [glow, warmGlow],
    update: (t, _dt, active) => {
      const gap = 0.62 + Math.sin(t * 0.85) * 0.14 + active * 0.1
      halfLeft.position.x = -gap * 0.5
      halfRight.position.x = gap * 0.5
      houseRoot.position.y = -2.15 + Math.sin(t * 0.75) * 0.05
      houseRoot.rotation.y = Math.sin(t * 0.3) * 0.16
      houseRoot.rotation.z = Math.sin(t * 0.42) * 0.012

      crackMat.emissiveIntensity = 1.15 + 0.28 * Math.sin(t * 4.3) + active * 0.2
      warmMat.emissiveIntensity = 0.85 + 0.12 * Math.sin(t * 2.8 + 0.6) + active * 0.1
      particleMat.emissiveIntensity = 1.5 + 0.25 * Math.sin(t * 5.1)
      crackLightA.intensity = 5 + 1.5 * Math.abs(Math.sin(t * 3.8)) + active * 2
      crackLightB.intensity = 4 + 1.2 * Math.abs(Math.sin(t * 4.4 + 1.2)) + active * 1.5
      windowLight.intensity = 4 + 0.8 * Math.sin(t * 2.4 + 0.4) + active * 1.2

      for (let i = 0; i < particleMeta.length; i++) {
        const p = particleMeta[i]
        particleDummy.position.set(
          p.baseX + Math.cos(t * p.speed * 0.7 + p.phase) * p.ampX,
          p.baseY + Math.sin(t * p.speed + p.phase) * p.ampY,
          p.baseZ + Math.sin(t * p.speed * 0.5 + p.phase) * 0.06,
        )
        particleDummy.rotation.set(t * 0.5 + p.phase, t * 0.8 + p.phase, 0)
        particleDummy.scale.setScalar(p.scale)
        particleDummy.updateMatrix()
        particles.setMatrixAt(i, particleDummy.matrix)
      }
      particles.instanceMatrix.needsUpdate = true

      halo.rotation.z = t * 0.3
      halo2.rotation.z = -t * 0.2
      ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.12 + active * 0.1
      ;(warmGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value =
        0.14 + active * 0.08 + 0.03 * Math.sin(t * 2.6)
    },
  }
}

/* ── 03 · Grid — réseau d'énergie ────────────────────────────── */
function buildGrid(accent: string, accent2: string, high: boolean): ArtifactBuilt {
  const g = new THREE.Group()

  // Boule de Tesla : sphère énergétique centrale d'où partent les arcs.
  const orb = new THREE.Group()
  orb.position.y = 0.18
  g.add(orb)

  const orbMat = createEnergyCoreMaterial({
    core: '#f4fdff',
    mid: accent,
    edge: '#072457',
    amp: 0.16,
  })
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, high ? 3 : 2), orbMat)
  orb.add(core)
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), makeEmissive('#e8fbff', 2.1))
  orb.add(inner)
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.65, 1),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(accent).multiplyScalar(1.5),
      wireframe: true,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  orb.add(shell)
  const orbRing = createAdditiveRing(0.8, 0.018, accent, 0.65, 1.8)
  orbRing.rotation.x = 1.2
  orb.add(orbRing)

  // Arcs électriques générés procéduralement (segments additifs HDR).
  const arcs = new THREE.Group()
  arcs.position.copy(orb.position)
  g.add(arcs)

  interface ArcBuffer {
    lines: THREE.LineSegments
    pos: Float32Array
    attr: THREE.BufferAttribute
    max: number
    count: number
    mat: THREE.LineBasicMaterial
  }
  const makeArcBuffer = (maxSegments: number, color: THREE.Color, opacity: number): ArcBuffer => {
    const pos = new Float32Array(maxSegments * 2 * 3)
    const geo = new THREE.BufferGeometry()
    const attr = new THREE.BufferAttribute(pos, 3)
    attr.setUsage(THREE.DynamicDrawUsage)
    geo.setAttribute('position', attr)
    geo.setDrawRange(0, 0)
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const lines = new THREE.LineSegments(geo, mat)
    lines.frustumCulled = false
    lines.renderOrder = 6
    arcs.add(lines)
    return { lines, pos, attr, max: maxSegments, count: 0, mat }
  }

  const mainColor = new THREE.Color(accent).lerp(new THREE.Color('#ffffff'), 0.55).multiplyScalar(2.3)
  const hotColor = new THREE.Color(accent2).lerp(new THREE.Color('#ffffff'), 0.25).multiplyScalar(2.1)
  const mainArc = makeArcBuffer(180, mainColor, 0.9)
  const hotArc = makeArcBuffer(90, hotColor, 0.78)

  const pushSeg = (buf: ArcBuffer, a: THREE.Vector3, b: THREE.Vector3) => {
    if (buf.count >= buf.max) return
    const o = buf.count * 6
    buf.pos[o] = a.x
    buf.pos[o + 1] = a.y
    buf.pos[o + 2] = a.z
    buf.pos[o + 3] = b.x
    buf.pos[o + 4] = b.y
    buf.pos[o + 5] = b.z
    buf.count++
  }

  const randomDir = () => {
    const u = Math.random() * 2 - 1
    const a = Math.random() * Math.PI * 2
    const r = Math.sqrt(Math.max(0, 1 - u * u))
    return new THREE.Vector3(r * Math.cos(a), u, r * Math.sin(a))
  }

  const makeBolt = (buf: ArcBuffer, length: number, segments: number, jitter: number, branch: boolean) => {
    const dir = randomDir()
    const startR = 0.42
    const pts: THREE.Vector3[] = [dir.clone().multiplyScalar(startR)]
    for (let i = 1; i <= segments; i++) {
      const t = i / segments
      const p = dir.clone().multiplyScalar(startR + (length - startR) * t)
      const env = Math.sin(Math.PI * t) * jitter
      p.x += (Math.random() * 2 - 1) * env
      p.y += (Math.random() * 2 - 1) * env
      p.z += (Math.random() * 2 - 1) * env
      if (i === segments) p.copy(dir).multiplyScalar(length)
      pts.push(p)
    }
    for (let i = 0; i < pts.length - 1; i++) pushSeg(buf, pts[i], pts[i + 1])

    if (branch && pts.length > 5 && Math.random() < 0.7) {
      const idx = 2 + Math.floor(Math.random() * (pts.length - 4))
      let p = pts[idx].clone()
      const bDir = dir.clone()
      bDir.x += (Math.random() * 2 - 1) * 0.9
      bDir.y += (Math.random() * 2 - 1) * 0.9
      bDir.z += (Math.random() * 2 - 1) * 0.9
      bDir.normalize()
      const bLen = 0.35 + Math.random() * 0.55
      const bSegs = 2 + Math.floor(Math.random() * 2)
      for (let i = 1; i <= bSegs; i++) {
        const t = i / bSegs
        const next = p
          .clone()
          .addScaledVector(bDir, (bLen * t) / bSegs * 2.2)
          .add(
            new THREE.Vector3(
              (Math.random() * 2 - 1) * 0.07,
              (Math.random() * 2 - 1) * 0.07,
              (Math.random() * 2 - 1) * 0.07,
            ),
          )
        pushSeg(buf, p, next)
        p = next
      }
    }
  }

  const regenerate = () => {
    mainArc.count = 0
    hotArc.count = 0
    for (let i = 0; i < 8; i++) {
      makeBolt(mainArc, 1.95 + Math.random() * 1.05, 7 + Math.floor(Math.random() * 3), 0.32, true)
    }
    for (let i = 0; i < 3; i++) {
      makeBolt(hotArc, 1.5 + Math.random() * 1.1, 6 + Math.floor(Math.random() * 2), 0.26, false)
    }
    mainArc.attr.needsUpdate = true
    hotArc.attr.needsUpdate = true
    mainArc.lines.geometry.setDrawRange(0, mainArc.count * 2)
    hotArc.lines.geometry.setDrawRange(0, hotArc.count * 2)
  }
  regenerate()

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
  const coreGlow = makeGlowSprite(accent, 2.7, 0.62, 2.3)
  coreGlow.position.copy(orb.position)
  g.add(coreGlow)

  let arcTimer = 0
  const update = (t: number, dt: number, active: number) => {
    orbMat.uniforms.uTime.value = t
    orbMat.uniforms.uIgnite.value = 0.85 + 0.25 * Math.sin(t * 4.6) + active * 0.2
    core.rotation.y = t * 0.35
    shell.rotation.y = -t * 0.4
    shell.rotation.x = t * 0.22
    orbRing.rotation.z = t * 0.5

    arcTimer += dt
    if (arcTimer > 0.07) {
      arcTimer = 0
      regenerate()
    }
    arcs.rotation.y = t * 0.12
    arcs.rotation.z = Math.sin(t * 0.3) * 0.12

    mainArc.mat.opacity = (0.62 + 0.3 * Math.abs(Math.sin(t * 17.3))) * (0.55 + 0.45 * active)
    hotArc.mat.opacity = (0.5 + 0.28 * Math.abs(Math.sin(t * 13.1 + 1.7))) * (0.5 + 0.5 * active)
    halo.rotation.z = t * 0.25
    halo2.rotation.z = -t * 0.17
    ;(coreGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value =
      (0.45 + 0.22 * Math.abs(Math.sin(t * 3.2))) * (0.55 + 0.45 * active)
    ;(glow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.18 + active * 0.16
  }

  return {
    group: g,
    glows: [glow, coreGlow],
    update,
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

