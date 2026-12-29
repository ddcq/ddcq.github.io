import * as THREE from 'three'
import {
  createAdditiveRing,
  createOrbitParticles,
  disposeObject,
  makeEmissive,
  makeGlowSprite,
  makeMetal,
} from '../materials'
import { clamp, frameForView, lerp, sampleCurve, smootherstep, smoothstep, V3 } from '../camera'
import { rng } from '../textures'
import type { CameraPose, Quality, UpdateContext, ViewInfo, Zone } from './types'
import { createInstrumentRing, glowLine } from './util'

const SunriseShader = {
  uniforms: {
    uTime: { value: 0 },
    uIntensity: { value: 1 },
    uGold: { value: new THREE.Color('#ffc857') },
    uPink: { value: new THREE.Color('#ff4fa3') },
    uViolet: { value: new THREE.Color('#6a2ed6') },
    uDark: { value: new THREE.Color('#0b0414') },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uGold;
    uniform vec3 uPink;
    uniform vec3 uViolet;
    uniform vec3 uDark;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.55;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = p * 2.03 + vec2(11.3, 7.1);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      float horizon = -0.22;
      vec2 sunPos = vec2(0.0, 0.02);
      float ds = length(p - sunPos);

      // ciel : violet profond vers or
      vec3 sky = mix(vec3(0.015, 0.008, 0.05), uViolet * 0.55, smoothstep(-0.1, 1.1, p.y));
      sky = mix(sky, uPink * 0.5, smoothstep(0.2, horizon + 0.35, p.y) * 0.55);

      // soleil & halo
      float halo = exp(-ds * 1.25);
      float glow = exp(-ds * 2.6);
      float disc = smoothstep(0.2, 0.165, ds);
      float ang = atan(p.y - sunPos.y, p.x - sunPos.x);
      float rays = pow(0.5 + 0.5 * sin(ang * 14.0 + uTime * 0.22 + 1.4 * sin(uTime * 0.3)), 3.0);
      rays *= smoothstep(0.14, 0.32, ds) * smoothstep(1.2, 0.28, ds);

      sky += uPink * halo * 0.55;
      sky += uGold * glow * 1.0;
      sky += vec3(1.0, 0.92, 0.8) * disc * 1.45;
      sky += uGold * rays * halo * 0.85;

      // bandes nuageuses
      float cl = fbm(vec2(p.x * 1.9 + uTime * 0.035, p.y * 4.6 - 0.8));
      float clMask = smoothstep(0.46, 0.78, cl) * smoothstep(horizon - 0.02, horizon + 0.3, p.y);
      vec3 cloudCol = mix(uDark * 2.2, uPink * 0.75 + uViolet * 0.3, smoothstep(-0.1, 0.8, p.y));
      sky = mix(sky, cloudCol, clMask * 0.62);

      // ligne d'horizon incandescente
      float hline = exp(-abs(p.y - horizon) * 46.0);
      sky += vec3(1.0, 0.8, 0.55) * hline * 1.5;

      // sol sombre + réflexion du soleil
      vec3 ground = uDark * 1.2 + uViolet * 0.12 + uPink * exp(-ds * 2.4) * 0.28;
      float below = smoothstep(horizon + 0.015, horizon - 0.05, p.y);
      vec3 col = mix(sky, ground, below);

      // fines étoiles dans la partie haute
      vec2 sp = floor(vUv * 160.0);
      float star = step(0.9965, hash(sp)) * smoothstep(0.35, 0.9, p.y) * (0.5 + 0.5 * sin(uTime * 2.0 + hash(sp) * 20.0));
      col += vec3(0.75, 0.85, 1.0) * star * 0.7;

      // masque circulaire + liseré
      float mask = smoothstep(1.0, 0.925, r);
      col *= mask;
      float rim = smoothstep(0.86, 0.95, r) * smoothstep(1.0, 0.95, r);
      col += uGold * rim * 0.55;
      col *= uIntensity;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
}

export function createBeyondZone(quality: Quality): Zone {
  const group = new THREE.Group()
  const high = quality === 'high'
  const rand = rng(606)

  group.add(new THREE.AmbientLight(0x2c1a3e, 0.8))
  const gateLight = new THREE.PointLight(0xffc857, 480, 90, 1.6)
  gateLight.position.set(0, 1.5, 7)
  const pinkLight = new THREE.PointLight(0xff5fa2, 260, 80, 1.7)
  pinkLight.position.set(-7, -4, 6)
  const coolLight = new THREE.PointLight(0x6a6cff, 160, 70, 1.7)
  coolLight.position.set(6, 5, 8)
  group.add(gateLight, pinkLight, coolLight)

  /* ── Portail de l'horizon ── */
  const GATE_Y = 0.5
  const gate = new THREE.Group()
  gate.position.set(0, GATE_Y, 0)
  group.add(gate)

  const portalMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.clone(SunriseShader.uniforms),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: SunriseShader.vertexShader,
    fragmentShader: SunriseShader.fragmentShader,
  })
  const portal = new THREE.Mesh(new THREE.CircleGeometry(5.05, 96), portalMat)
  portal.position.z = -0.06
  gate.add(portal)

  // anneaux du portail
  const outer = new THREE.Mesh(new THREE.TorusGeometry(5.32, 0.24, 12, 160), makeMetal(0x4a3a1c, 0.26, 0.95))
  gate.add(outer)
  const outerGlow = createAdditiveRing(5.32, 0.055, '#ffc857', 0.85, 2.0)
  gate.add(outerGlow)
  const innerGlow = createAdditiveRing(5.02, 0.035, '#ff5fa2', 0.7, 1.8)
  gate.add(innerGlow)
  const instrument = createInstrumentRing(6.1, '#ffc857', 40, 0x3a2c12)
  gate.add(instrument)
  const haloA = createAdditiveRing(7.1, 0.03, '#ff5fa2', 0.45, 1.7)
  haloA.rotation.set(0.22, 0.38, 0.1)
  gate.add(haloA)
  const haloB = createAdditiveRing(8.2, 0.02, '#ffc857', 0.35, 1.6)
  haloB.rotation.set(-0.3, -0.25, 0.4)
  gate.add(haloB)

  // segments lumineux sur l'anneau
  const segments = new THREE.Group()
  const segGeo = new THREE.BoxGeometry(0.16, 0.5, 0.3)
  const segMat = makeEmissive('#ffc857', 2.0)
  const inst = new THREE.InstancedMesh(segGeo, segMat, 12)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    dummy.position.set(Math.cos(a) * 5.32, Math.sin(a) * 5.32, 0.2)
    dummy.rotation.set(0, 0, a + Math.PI / 2)
    dummy.updateMatrix()
    inst.setMatrixAt(i, dummy.matrix)
  }
  inst.instanceMatrix.needsUpdate = true
  segments.add(inst)
  gate.add(segments)

  // lueurs atmosphériques derrière le portail
  const sunGlow = makeGlowSprite('#ffb45c', 34, 0.22, 2.2)
  sunGlow.position.set(0, 0, -7)
  gate.add(sunGlow)
  const pinkGlow = makeGlowSprite('#ff4fa3', 22, 0.2, 2.4)
  pinkGlow.position.set(-5, -4, -6)
  gate.add(pinkGlow)

  /* ── Vaisseau en approche ── */
  const ship = new THREE.Group()
  group.add(ship)
  const shipBody = new THREE.Group()
  ship.add(shipBody)
  const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.0, 10), makeMetal(0xd4e0f6, 0.22, 0.92))
  fuselage.rotation.x = Math.PI / 2
  shipBody.add(fuselage)
  const wing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.09, 0.98), makeMetal(0x9fb6e2, 0.26, 0.92))
  wing.position.z = -0.55
  shipBody.add(wing)
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.95, 0.85), makeMetal(0x8aa2d0, 0.26, 0.92))
  tailFin.position.set(0, 0.42, -1.05)
  shipBody.add(tailFin)
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), makeEmissive('#7fe8ff', 1.5))
  canopy.scale.set(0.9, 0.6, 1.6)
  canopy.position.set(0, 0.26, 0.55)
  shipBody.add(canopy)
  const engineGlow = makeGlowSprite('#ffb454', 3.0, 0.7, 2.2)
  engineGlow.position.set(0, 0, -1.7)
  shipBody.add(engineGlow)
  const flameMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
  flameMat.color.set('#ffd28a').multiplyScalar(2.0)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.6, 8, 1, true), flameMat)
  flame.rotation.x = Math.PI / 2
  flame.position.z = -2.35
  shipBody.add(flame)
  // traînée (points locaux derrière le vaisseau)
  const trailPts: THREE.Vector3[] = []
  for (let i = 0; i < 12; i++) {
    const t = i / 11
    trailPts.push(V3(Math.sin(i * 0.9) * 0.25 * t, Math.sin(i * 0.7 + 1) * 0.2 * t, -2.2 - t * 9))
  }
  const trail = glowLine(trailPts, '#ffc857', 0.35, 1.5)
  shipBody.add(trail)

  const shipPath = [
    V3(-5.4, 1.2, 15.5),
    V3(-4.2, 0.6, 10.5),
    V3(-2.6, 0.4, 6.4),
    V3(-1.1, 0.55, 2.8),
    V3(0.0, 0.62, -0.6),
    V3(0.6, 0.7, -5.5),
  ]

  /* ── Ceinture de débris & poussière ── */
  const rockGeo = new THREE.DodecahedronGeometry(1, 0)
  const rockMat = makeMetal(0x3a2c46, 0.5, 0.8)
  const rockCount = high ? 30 : 16
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount)
  const rockData: Array<{ r: number; a: number; z: number; s: number; sp: number }> = []
  for (let i = 0; i < rockCount; i++) {
    const r = 7.2 + rand() * 4.4
    const a = rand() * Math.PI * 2
    const z = (rand() - 0.5) * 5
    const s = 0.14 + rand() * 0.34
    rockData.push({ r, a, z, s, sp: 0.06 + rand() * 0.1 })
    dummy.position.set(Math.cos(a) * r, Math.sin(a) * r + GATE_Y, z)
    dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3)
    dummy.scale.setScalar(s)
    dummy.updateMatrix()
    rocks.setMatrixAt(i, dummy.matrix)
  }
  rocks.instanceMatrix.needsUpdate = true
  group.add(rocks)

  const dust = createOrbitParticles({
    count: high ? 260 : 110,
    rMin: 5.6,
    rMax: 10.5,
    yMin: -1.8,
    yMax: 1.8,
    colorA: '#ffc857',
    colorB: '#ff5fa2',
    size: 1.05,
    speed: 0.2,
    opacity: 0.6,
    wobble: 0.8,
    flat: true,
  })
  dust.points.rotation.x = Math.PI / 2
  dust.points.position.set(0, GATE_Y, 0)
  group.add(dust.points)

  const tmpLook = new THREE.Vector3()

  const update = (ctx: UpdateContext) => {
    const { time, dt, u } = ctx
    const ascent = smootherstep(0.55, 1, u)
    const portalPulse = 0.92 + 0.08 * Math.sin(time * 1.3) + 0.06 * Math.sin(time * 2.7)
    portalMat.uniforms.uTime.value = time
    portalMat.uniforms.uIntensity.value = (0.68 + ascent * 0.22) * portalPulse

    gate.rotation.z = Math.sin(time * 0.12) * 0.03
    instrument.rotation.z = time * 0.045
    segments.rotation.z = -time * 0.09
    outerGlow.rotation.z = time * 0.06
    haloA.rotation.z = time * 0.07
    haloB.rotation.z = -time * 0.05
    haloA.rotation.x = 0.22 + Math.sin(time * 0.25) * 0.1
    haloB.rotation.y = -0.25 + Math.sin(time * 0.2) * 0.12
    sunGlow.lookAt(ctx.cameraPos)
    pinkGlow.lookAt(ctx.cameraPos)
    ;(sunGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.18 + 0.14 * ascent + 0.04 * Math.sin(time * 1.1)
    ;(pinkGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.14 + 0.1 * ascent

    // vaisseau : avance vers le portail puis traverse la lumière
    const tShip = clamp((u - 0.08) / 0.74, 0, 1)
    const pos = sampleCurve(shipPath, 0.02 + tShip * 0.96)
    const posNext = sampleCurve(shipPath, Math.min(0.999, 0.02 + tShip * 0.96 + 0.02))
    ship.position.copy(pos)
    ship.position.y += Math.sin(time * 1.4) * 0.08
    tmpLook.copy(posNext)
    tmpLook.y += 0.1
    ship.lookAt(tmpLook)
    ship.rotateZ(Math.sin(time * 0.9) * 0.14 - 0.12 * (1 - tShip))
    const vanish = smoothstep(0.88, 1.0, tShip)
    const shipScale = 0.95 * (1 - vanish * 0.92)
    ship.scale.setScalar(Math.max(0.002, shipScale))
    ship.visible = u < 0.82 || shipScale > 0.01
    flame.scale.set(1 + 0.16 * Math.sin(time * 22), 1 + 0.2 * Math.sin(time * 17), 1 + 0.16 * Math.sin(time * 22))
    ;(engineGlow.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.55 + 0.2 * Math.sin(time * 19)
    ;(trail.material as THREE.LineBasicMaterial).opacity = 0.22 * (1 - vanish)

    // débris : dérive lente
    for (let i = 0; i < rockCount; i++) {
      const r = rockData[i]
      const a = r.a + time * r.sp * 0.35
      dummy.position.set(Math.cos(a) * r.r, Math.sin(a) * r.r + GATE_Y, r.z)
      dummy.rotation.set(r.a + time * 0.1, time * 0.08 * r.sp * 10, r.a * 2)
      dummy.scale.setScalar(r.s)
      dummy.updateMatrix()
      rocks.setMatrixAt(i, dummy.matrix)
    }
    rocks.instanceMatrix.needsUpdate = true

    dust.uniforms.uTime.value = time
    dust.uniforms.uOpacity.value = 0.35 + 0.25 * ascent

    gateLight.intensity = (330 + 160 * ascent) * portalPulse
    pinkLight.intensity = 200 + 90 * Math.sin(time * 0.8 + 1)
    coolLight.intensity = 120 + 70 * ascent
    void dt
  }

  const cameraPoints = [
    V3(-2.2, 1.6, 27),
    V3(2.4, 0.9, 23.2),
    V3(-4.2, 1.8, 25),
    V3(-7.2, 3.1, 31),
    V3(-10.6, 4.8, 41),
  ]

  const camera = (u: number, view: ViewInfo): CameraPose => {
    const t = clamp(u)
    const pos = sampleCurve(cameraPoints, t)
    const look = V3(0, lerp(0.65, 0.35, smoothstep(0.2, 1, t)), 0)
    const fov = lerp(46, 42, smoothstep(0.3, 1, t))
    return frameForView(pos, look, fov, view, {
      shiftX: lerp(0.36, 0.42, smoothstep(0.45, 1, t)),
      shiftY: 0,
      narrowPull: lerp(1.4, 1.52, smoothstep(0.4, 1, t)),
      narrowShiftX: 0,
      narrowShiftY: 0.26,
    })
  }

  return {
    group,
    palette: { deep: '#100616', a: '#6a2ed6', b: '#ffc857', c: '#ff5fa2' },
    update,
    camera,
    dispose: () => disposeObject(group),
  }
}
