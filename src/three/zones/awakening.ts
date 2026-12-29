import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {
  createEnergyCoreMaterial,
  createOrbitParticles,
  disposeObject,
  makeEmissive,
  makeGlowSprite,
  makeMetal,
} from '../materials'
import {
  clamp,
  frameForView,
  lerp,
  sampleCurve,
  smootherstep,
  smoothstep,
  V3,
} from '../camera'
import { rng } from '../textures'
import type { CameraPose, Quality, UpdateContext, ViewInfo, Zone } from './types'

function createMechanicalRing(radius: number, segments: number, color: string, gapEvery = 0, thickness = 0.14) {
  const group = new THREE.Group()
  const arc = (Math.PI * 2 * radius) / segments
  const count = segments - (gapEvery ? Math.floor(segments / gapEvery) : 0)

  const bodyGeo = new THREE.BoxGeometry(arc * 0.86, thickness, thickness * 1.55)
  const bodyMat = makeMetal(0x2c3d68, 0.24, 0.95)
  const body = new THREE.InstancedMesh(bodyGeo, bodyMat, count)

  const stripGeo = new THREE.BoxGeometry(arc * 0.46, thickness * 0.3, thickness * 1.62)
  const stripMat = makeEmissive(color, 2.2)
  const strip = new THREE.InstancedMesh(stripGeo, stripMat, count)

  const dummy = new THREE.Object3D()
  let idx = 0
  for (let i = 0; i < segments; i++) {
    if (gapEvery && i % gapEvery === gapEvery - 1) continue
    const a = (i / segments) * Math.PI * 2
    dummy.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0)
    dummy.rotation.set(0, 0, a + Math.PI / 2)
    dummy.updateMatrix()
    body.setMatrixAt(idx, dummy.matrix)
    strip.setMatrixAt(idx, dummy.matrix)
    idx++
  }
  body.instanceMatrix.needsUpdate = true
  strip.instanceMatrix.needsUpdate = true
  group.add(body, strip)
  return group
}

function createThinRing(radius: number, color: string, opacity = 0.9, tube = 0.032) {
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mat.color.set(color).multiplyScalar(1.9)
  return new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 180), mat)
}

function createLightShaft(color: string, height: number, rTop: number, rBottom: number, opacity: number) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float fade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
        float rays = 0.62 + 0.38 * sin(vUv.x * 18.85 + uTime * 0.7) * sin(vUv.x * 6.2831 - uTime * 0.4);
        float a = uOpacity * fade * rays;
        gl_FragColor = vec4(uColor * a * 2.2, a);
      }
    `,
  })
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, height, 40, 1, true), mat)
  return { mesh, uniforms: mat.uniforms }
}

export function createAwakeningZone(quality: Quality): Zone {
  const group = new THREE.Group()
  const high = quality === 'high'
  const rand = rng(101)

  const uniformsToUpdate: Array<(ctx: UpdateContext) => void> = []

  /* ── Lumières ── */
  const coreLight = new THREE.PointLight(0x52e6ff, 80, 90, 1.6)
  coreLight.position.set(0, 0.5, 2.5)
  group.add(coreLight)

  const fillLight = new THREE.PointLight(0x7a5cff, 40, 70, 1.7)
  fillLight.position.set(-10, 6, -8)
  group.add(fillLight)

  const warmLight = new THREE.PointLight(0xff5fa2, 25, 60, 1.8)
  warmLight.position.set(10, -3, 7)
  group.add(warmLight)

  const ambient = new THREE.AmbientLight(0x2b3f80, 0.5)
  group.add(ambient)

  /* ── Noyau de plasma ── */
  const coreGroup = new THREE.Group()
  group.add(coreGroup)

  const coreMat = createEnergyCoreMaterial({
    core: '#eafcff',
    mid: '#57e5ff',
    edge: '#2748ff',
    amp: 0.34,
  })
  const coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(2.15, high ? 5 : 3), coreMat)
  coreGroup.add(coreMesh)

  const innerMat = createEnergyCoreMaterial({
    core: '#ffffff',
    mid: '#c9f7ff',
    edge: '#46a6ff',
    amp: 0.12,
    opacity: 1.15,
  })
  const innerMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, high ? 3 : 2), innerMat)
  coreGroup.add(innerMesh)

  const coreGlow = makeGlowSprite('#4fdcff', 17, 0.5, 2.4)
  coreGlow.position.z = -0.6
  coreGroup.add(coreGlow)

  const coreGlow2 = makeGlowSprite('#8a5cff', 30, 0.28, 2.8)
  coreGlow2.position.z = -2
  coreGroup.add(coreGlow2)

  /* ── Anneaux gyroscopiques ── */
  interface RingDef {
    group: THREE.Group
    tx: number
    ty: number
    tz: number
    spin: number
    speed: number
    phase: number
  }
  const rings: RingDef[] = []

  const ringDefs: Array<[number, number, string, number, number, number, number, number, number]> = [
    // radius, segments, color, tiltX, tiltY, tiltZ, speed, gapEvery, phase
    [3.45, high ? 36 : 26, '#57e8ff', 1.05, 0.15, 0.35, 0.42, 6, 0],
    [4.35, high ? 46 : 32, '#8f6bff', -0.72, 0.5, 0.55, -0.3, 0, 1.7],
    [5.25, high ? 54 : 36, '#ff5fa2', 1.35, -0.25, 0.85, 0.22, 7, 3.1],
  ]
  for (const [radius, segments, color, tx, ty, tz, speed, gapEvery, phase] of ringDefs) {
    const g = new THREE.Group()
    const mech = createMechanicalRing(radius, segments, color, gapEvery, 0.13)
    g.add(mech)
    const glowRing = createThinRing(radius + 0.12, color, 0.85, 0.028)
    g.add(glowRing)
    group.add(g)
    rings.push({ group: g, tx, ty, tz, spin: 0, speed, phase })
  }

  // anneaux d'énergie fins autour du noyau
  const energyRingA = createThinRing(2.85, '#9df4ff', 0.9, 0.022)
  const energyRingB = createThinRing(3.02, '#c18cff', 0.75, 0.018)
  energyRingA.rotation.x = 1.2
  energyRingB.rotation.x = -0.8
  energyRingB.rotation.y = 0.5
  group.add(energyRingA, energyRingB)

  /* ── Monolithes ── */
  interface Monolith {
    group: THREE.Group
    baseAngle: number
    startDelay: number
    slitMat: THREE.MeshBasicMaterial
  }
  const monoliths: Monolith[] = []
  const monolithCount = high ? 10 : 8
  const monoR = 12.5
  const monolithGeo = new RoundedBoxGeometry(1.15, 9.5, 3.0, 3, 0.14)
  const monolithMat = makeMetal(0x18213f, 0.3, 0.92)
  const slitGeo = new THREE.BoxGeometry(0.1, 8.2, 0.08)
  const notchGeo = new THREE.BoxGeometry(0.9, 0.06, 0.08)

  for (let i = 0; i < monolithCount; i++) {
    const angle = (i / monolithCount) * Math.PI * 2 + 0.18
    const mg = new THREE.Group()
    const body = new THREE.Mesh(monolithGeo, monolithMat)
    mg.add(body)
    const slitMat = makeEmissive(i % 2 === 0 ? '#4fe6ff' : '#ff5fa2', 2.2)
    const slit = new THREE.Mesh(slitGeo, slitMat)
    slit.position.set(0, 0.15, 1.53)
    mg.add(slit)
    for (let k = 0; k < 4; k++) {
      const notch = new THREE.Mesh(notchGeo, slitMat)
      notch.position.set(0, -3.2 + k * 2.1, 1.53)
      mg.add(notch)
    }
    // petit socle énergétique au sommet
    const capMat = makeEmissive('#9ff4ff', 1.8)
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 1.6), capMat)
    cap.position.y = 4.78
    mg.add(cap)

    mg.position.set(Math.sin(angle) * monoR, -14, Math.cos(angle) * monoR)
    mg.rotation.y = angle
    group.add(mg)
    monoliths.push({ group: mg, baseAngle: angle, startDelay: rand() * 0.08, slitMat })
  }

  /* ── Plateforme & anneaux au sol ── */
  const platform = new THREE.Group()
  const platformDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(26, 29, 0.8, 72),
    makeMetal(0x0c1228, 0.32, 0.9),
  )
  platformDisc.position.y = -6.8
  platform.add(platformDisc)

  const platformInner = new THREE.Mesh(
    new THREE.CylinderGeometry(8.5, 9.2, 0.28, 64),
    makeMetal(0x1a2548, 0.22, 0.95),
  )
  platformInner.position.y = -6.28
  platform.add(platformInner)

  const floorRings: THREE.Mesh[] = []
  for (const [r, color, op] of [
    [4.2, '#58e8ff', 0.7],
    [8.7, '#58e8ff', 0.55],
    [12.6, '#8f6bff', 0.45],
    [18.5, '#58e8ff', 0.3],
  ] as Array<[number, string, number]>) {
    const ring = createThinRing(r, color, op, 0.045)
    ring.rotation.x = Math.PI / 2
    ring.position.y = -6.24
    platform.add(ring)
    floorRings.push(ring)
  }

  // graduations radiales (fines, discrètes)
  const tickGeo = new THREE.BoxGeometry(0.07, 0.04, 1.5)
  const tickMat = makeEmissive('#4fe6ff', 0.9)
  const tickCount = high ? 48 : 28
  const ticks = new THREE.InstancedMesh(tickGeo, tickMat, tickCount)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2
    const r = i % 4 === 0 ? 21.5 : 23.2
    dummy.position.set(Math.cos(a) * r, -6.24, Math.sin(a) * r)
    dummy.rotation.set(0, -a + Math.PI / 2, 0)
    dummy.scale.set(1, 1, i % 4 === 0 ? 1.3 : 0.7)
    dummy.updateMatrix()
    ticks.setMatrixAt(i, dummy.matrix)
  }
  ticks.instanceMatrix.needsUpdate = true
  platform.add(ticks)

  // anneau de suspension sous la plateforme
  const underRing = createThinRing(10, '#7a6bff', 0.35, 0.08)
  underRing.rotation.x = Math.PI / 2
  underRing.position.y = -7.6
  platform.add(underRing)
  group.add(platform)

  /* ── Colonne de lumière ── */
  const shaftTop = createLightShaft('#4fe6ff', 42, 0.35, 3.2, 0.17)
  shaftTop.mesh.position.y = 14.5
  group.add(shaftTop.mesh)
  const shaftBottom = createLightShaft('#7b6bff', 26, 3.6, 0.5, 0.12)
  shaftBottom.mesh.position.y = -19
  group.add(shaftBottom.mesh)

  uniformsToUpdate.push((ctx) => {
    ;(shaftTop.uniforms.uTime as { value: number }).value = ctx.time
    ;(shaftBottom.uniforms.uTime as { value: number }).value = ctx.time
  })

  /* ── Éclats en orbite ── */
  interface ShardOrbit {
    group: THREE.Group
    speed: number
    tiltX: number
    tiltZ: number
  }
  const shardOrbits: ShardOrbit[] = []
  const shardGeo = new THREE.OctahedronGeometry(0.16, 0)
  const shardMat = makeMetal(0xb7d6ff, 0.16, 0.95)
  shardMat.emissive = new THREE.Color('#2c7dff')
  shardMat.emissiveIntensity = 0.55

  for (let o = 0; o < 3; o++) {
    const count = high ? 22 : 12
    const inst = new THREE.InstancedMesh(shardGeo, shardMat, count)
    const radius = 7.2 + o * 1.6
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.4
      const r = radius + (rand() - 0.5) * 1.8
      dummy.position.set(Math.cos(a) * r, (rand() - 0.5) * 2.2, Math.sin(a) * r)
      dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3)
      const s = 0.6 + rand() * 1.1
      dummy.scale.set(s * 0.65, s * 2.3, s * 0.65)
      dummy.updateMatrix()
      inst.setMatrixAt(i, dummy.matrix)
    }
    inst.instanceMatrix.needsUpdate = true
    const g = new THREE.Group()
    g.add(inst)
    group.add(g)
    shardOrbits.push({ group: g, speed: (o % 2 === 0 ? 1 : -1) * (0.16 + o * 0.07), tiltX: 0.4 + o * 0.5, tiltZ: 0.3 - o * 0.35 })
  }

  /* ── Particules ── */
  const spiral = createOrbitParticles({
    count: high ? 1500 : 650,
    rMin: 2.6,
    rMax: 17,
    yMin: -0.9,
    yMax: 0.9,
    colorA: '#5fe7ff',
    colorB: '#ff6fb8',
    size: 1.25,
    speed: 0.8,
    opacity: 0.95,
    wobble: 0.18,
    flat: true,
  })
  spiral.points.rotation.x = 0.16
  spiral.points.rotation.z = -0.1
  group.add(spiral.points)

  const halo = createOrbitParticles({
    count: high ? 800 : 320,
    rMin: 5,
    rMax: 20,
    yMin: -5,
    yMax: 6,
    colorA: '#7f8cff',
    colorB: '#5fe7ff',
    size: 0.95,
    speed: 0.35,
    opacity: 0.65,
    wobble: 0.5,
  })
  group.add(halo.points)

  /* ── Update ── */
  const cameraPoints = [
    V3(-7.6, 3.4, 43),
    V3(7.2, 1.8, 30),
    V3(3.8, -1.0, 21.5),
    V3(0.6, 0.9, 15.2),
    V3(0.0, 0.15, 10.4),
  ]

  const update = (ctx: UpdateContext) => {
    const { time, u } = ctx
    const ignite = clamp(0.56 + 0.6 * smootherstep(0.02, 0.42, u), 0, 1.16)
    const pulse = 0.9 + 0.1 * Math.sin(time * 1.6) + 0.06 * Math.sin(time * 3.1)

    // noyau
    coreMat.uniforms.uTime.value = time
    coreMat.uniforms.uIgnite.value = ignite * pulse
    innerMat.uniforms.uTime.value = time * 1.3
    innerMat.uniforms.uIgnite.value = ignite * 1.25 * pulse
    coreMesh.rotation.y = time * 0.18
    coreMesh.rotation.x = Math.sin(time * 0.21) * 0.25
    innerMesh.rotation.y = -time * 0.3
    const coreScale = lerp(0.72, 1.0, smootherstep(0.0, 0.45, u)) * (1 + 0.03 * Math.sin(time * 1.8))
    coreGroup.scale.setScalar(coreScale)
    ;(coreGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.16 + ignite * 0.34 * pulse
    ;(coreGlow2.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.08 + ignite * 0.2
    coreGlow.lookAt(ctx.cameraPos)
    coreGlow2.lookAt(ctx.cameraPos)

    // lumières
    coreLight.intensity = (55 + ignite * 330) * pulse
    fillLight.intensity = 20 + ignite * 55
    warmLight.intensity = 10 + ignite * 45
    ambient.intensity = 0.25 + ignite * 0.35

    // anneaux : rotation + alignement en portail sur la fin
    const align = smootherstep(0.7, 0.985, u)
    for (const r of rings) {
      r.spin += ctx.dt * r.speed * (0.55 + ignite * 0.7)
      const spin = r.spin + align * 2.2 * Math.sign(r.speed)
      r.group.rotation.set(
        r.tx * (1 - align) * (0.8 + 0.2 * Math.sin(time * 0.25 + r.phase)),
        0,
        r.tz * (1 - align) + spin,
      )
    }
    energyRingA.rotation.z = time * 0.7
    energyRingA.rotation.x = 1.2 + Math.sin(time * 0.4) * 0.2
    energyRingB.rotation.z = -time * 0.55
    energyRingB.rotation.y = 0.5 + Math.cos(time * 0.35) * 0.2

    // monolithes
    monoliths.forEach((m, i) => {
      const p = smootherstep(0, 1, clamp((u - 0.02 - m.startDelay * 0.5) / 0.32))
      const eased = 0.22 + 0.78 * p
      const hover = Math.sin(time * 0.55 + i * 1.3) * 0.32 * p
      m.group.position.y = lerp(-15.5, 0, eased) + hover + 0.2
      m.slitMat.color.set(i % 2 === 0 ? '#4fe6ff' : '#ff5fa2').multiplyScalar(0.35 + ignite * 1.9)
    })

    // éclats
    for (const o of shardOrbits) {
      o.group.rotation.y += ctx.dt * o.speed * (0.4 + ignite * 0.8)
      o.group.rotation.x = o.tiltX
      o.group.rotation.z = o.tiltZ
      o.group.scale.setScalar(lerp(0.6, 1, smootherstep(0.05, 0.5, u)))
    }

    // plateforme
    floorRings.forEach((ring, i) => {
      const m = ring.material as THREE.MeshBasicMaterial
      m.opacity = (0.3 + 0.4 * Math.sin(time * 0.8 - i * 0.9) * 0.5 + 0.25) * (0.35 + ignite * 0.65)
      ring.scale.setScalar(1 + 0.012 * Math.sin(time * 0.9 + i))
    })
    underRing.rotation.z = time * 0.08

    // particules
    spiral.uniforms.uTime.value = time
    spiral.uniforms.uOpacity.value = 0.25 + ignite * 0.72
    spiral.uniforms.uPull.value = smootherstep(0.72, 1, u)
    spiral.points.rotation.y = time * 0.045
    halo.uniforms.uTime.value = time
    halo.uniforms.uOpacity.value = 0.2 + ignite * 0.45
    halo.points.rotation.y = -time * 0.025

    for (const fn of uniformsToUpdate) fn(ctx)
  }

  const camera = (u: number, view: ViewInfo): CameraPose => {
    const t = clamp(u)
    const pos = sampleCurve(cameraPoints, t)
    const dive = smootherstep(0.84, 1, t)
    // léger rapprochement final dans le noyau
    pos.z -= dive * 3.4
    const look = V3(0, lerp(0.55, 0.05, smoothstep(0, 0.7, t)), lerp(0, -2.5, dive))
    const fov = lerp(47, 53, smoothstep(0, 0.6, t)) + dive * 15
    const settle = smootherstep(0.78, 0.985, t)
    return frameForView(pos, look, fov, view, {
      shiftX: lerp(0.34, 0, settle),
      shiftY: 0,
      narrowPull: lerp(1.18, 1, settle),
      narrowShiftY: lerp(0.3, 0.08, settle),
    })
  }

  return {
    group,
    palette: { deep: '#03040c', a: '#12349a', b: '#36d8ff', c: '#ff4fa3' },
    update,
    camera,
    dispose: () => disposeObject(group),
  }
}
