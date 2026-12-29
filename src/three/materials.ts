import * as THREE from 'three'
import { rng } from './textures'

/* ──────────────────────────────────────────────────────────────
 * Matières & shaders partagés par les zones du voyage
 * ────────────────────────────────────────────────────────────── */

const C = (hex: string | number) => new THREE.Color(hex)

export function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    const mat = (mesh as unknown as { material?: THREE.Material | THREE.Material[] }).material
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
    else if (mat) mat.dispose()
  })
}

/* ── Environnement procédural (remplace un HDRI) ─────────────── */

export function createEnvironmentMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const envScene = new THREE.Scene()

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          float h = vDir.y * 0.5 + 0.5;
          vec3 deep = vec3(0.012, 0.016, 0.055);
          vec3 mid = vec3(0.035, 0.06, 0.19);
          vec3 top = vec3(0.08, 0.14, 0.42);
          vec3 col = mix(deep, mid, smoothstep(0.0, 0.5, h));
          col = mix(col, top, smoothstep(0.5, 1.0, h) * 0.7);
          float horizon = exp(-pow((h - 0.46) * 9.0, 2.0));
          col += vec3(0.10, 0.32, 0.5) * horizon * 0.9;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  )
  envScene.add(dome)

  const panels: Array<[number, number, number, number, number, number, number]> = [
    // color, intensity, x, y, z, w, h
    [0x46e6ff, 7, -11, 7, 8, 12, 6],
    [0xff4fa3, 5, 13, 2, 6, 9, 11],
    [0xffb454, 4, -4, 3, -14, 14, 6],
    [0x4f6bff, 3.5, 6, -9, 4, 16, 7],
    [0xffffff, 5, 2, 12, 2, 10, 2.5],
    [0x8a6cff, 4, -13, -3, -4, 7, 8],
  ]

  for (const [color, intensity, x, y, z, w, h] of panels) {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
    mat.color.set(color).multiplyScalar(intensity)
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
    envScene.add(panel)
  }

  const pmrem = new THREE.PMREMGenerator(renderer)
  const rt = pmrem.fromScene(envScene, 0.06)
  pmrem.dispose()
  disposeObject(envScene)
  return rt.texture
}

/* ── Ciel : nébuleuse + étoiles + poussière ──────────────────── */

export interface SkyRig {
  group: THREE.Group
  uniforms: {
    uMap: { value: THREE.Texture }
    uDeep: { value: THREE.Color }
    uColA: { value: THREE.Color }
    uColB: { value: THREE.Color }
    uColC: { value: THREE.Color }
    uTime: { value: number }
    uIntensity: { value: number }
    uFlash: { value: number }
  }
}

export function createSky(nebulaTex: THREE.Texture): SkyRig {
  const uniforms = {
    uMap: { value: nebulaTex },
    uDeep: { value: C(0x04050f) },
    uColA: { value: C(0x3d6bff) },
    uColB: { value: C(0x46e6ff) },
    uColC: { value: C(0xff4fa3) },
    uTime: { value: 0 },
    uIntensity: { value: 1 },
    uFlash: { value: 0 },
  }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uDeep;
      uniform vec3 uColA;
      uniform vec3 uColB;
      uniform vec3 uColC;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uFlash;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        vec3 d1 = texture2D(uMap, uv + vec2(uTime * 0.0026, 0.0)).rgb;
        vec3 d2 = texture2D(uMap, uv * vec2(1.7, 1.35) + vec2(-uTime * 0.0018, 0.17)).rgb;
        vec3 d3 = texture2D(uMap, uv * vec2(2.3, 1.8) + vec2(uTime * 0.0012, 0.41)).rgb;

        float cloudA = smoothstep(0.30, 0.86, d1.r + d2.g * 0.22);
        float cloudB = smoothstep(0.42, 0.92, d2.r * (0.7 + 0.55 * d1.g));
        float cloudC = smoothstep(0.52, 0.95, d3.b * (0.65 + 0.6 * d1.b));

        vec3 col = uDeep;
        col = mix(col, uColA, cloudA * 0.82 * uIntensity);
        col = mix(col, uColB, cloudB * 0.62 * uIntensity);
        col = mix(col, uColC, cloudC * 0.5 * uIntensity);

        // bande lumineuse à l'équateur du ciel
        float band = exp(-pow((uv.y - 0.5) * 5.2, 2.0));
        col += uColA * band * 0.045 * uIntensity;

        // poussière d'étoiles lointaine dans la texture
        float dust = smoothstep(0.985, 1.0, d2.g * d3.g + fract(sin(dot(floor(uv * 900.0), vec2(12.9898, 78.233))) * 43758.5453) * 0.25);
        col += vec3(0.8, 0.9, 1.0) * dust * 0.55;

        // assombrissement doux aux pôles
        float pole = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);
        col *= 0.72 + 0.28 * pole;

        col += vec3(0.65, 0.85, 1.0) * uFlash;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat)
  mesh.scale.setScalar(320)
  mesh.renderOrder = -100
  mesh.frustumCulled = false

  const group = new THREE.Group()
  group.add(mesh)
  return { group, uniforms }
}

export interface StarfieldRig {
  points: THREE.Points
  uniforms: { uTime: { value: number }; uDpr: { value: number }; uOpacity: { value: number } }
}

export function createStarfield(count: number, radius: number, seed = 1): StarfieldRig {
  const rand = rng(seed)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)

  const palette = [C(0xffffff), C(0xbfe9ff), C(0x9fb4ff), C(0xffd9b0), C(0xffb7e2)]

  for (let i = 0; i < count; i++) {
    // distribution sur sphère
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const r = radius * (0.72 + rand() * 0.28)
    const s = Math.sqrt(1 - u * u)
    positions[i * 3] = Math.cos(theta) * s * r
    positions[i * 3 + 1] = u * r
    positions[i * 3 + 2] = Math.sin(theta) * s * r
    const col = palette[Math.floor(rand() * palette.length)]
    colors[i * 3] = col.r
    colors[i * 3 + 1] = col.g
    colors[i * 3 + 2] = col.b
    sizes[i] = 0.9 + Math.pow(rand(), 3) * 3.6
    phases[i] = rand() * Math.PI * 2
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

  const uniforms = {
    uTime: { value: 0 },
    uDpr: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) },
    uOpacity: { value: 1 },
  }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uDpr;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = aColor;
        vTwinkle = 0.55 + 0.45 * sin(uTime * (0.5 + aPhase * 0.22) + aPhase * 7.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uDpr * (0.85 + 0.25 * vTwinkle);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float core = smoothstep(0.5, 0.0, d);
        float glow = pow(core, 4.0);
        float sparkle = max(0.0, 1.0 - abs(p.x) * 14.0) * max(0.0, 1.0 - abs(p.y) * 2.6) * 0.35
                      + max(0.0, 1.0 - abs(p.y) * 14.0) * max(0.0, 1.0 - abs(p.x) * 2.6) * 0.35;
        float lum = (glow + sparkle * glow) * vTwinkle;
        gl_FragColor = vec4(vColor * lum * uOpacity * 1.5, lum * uOpacity);
      }
    `,
  })

  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  return { points, uniforms }
}

export interface DustRig {
  points: THREE.Points
  uniforms: {
    uTime: { value: number }
    uDpr: { value: number }
    uColorA: { value: THREE.Color }
    uColorB: { value: THREE.Color }
    uOpacity: { value: number }
  }
}

export function createDustField(count: number, radius = 22, seed = 7): DustRig {
  const rand = rng(seed)
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const sizes = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1
    const theta = rand() * Math.PI * 2
    const r = radius * (0.18 + Math.pow(rand(), 0.7) * 0.82)
    const s = Math.sqrt(1 - u * u)
    positions[i * 3] = Math.cos(theta) * s * r
    positions[i * 3 + 1] = u * r * 0.7
    positions[i * 3 + 2] = Math.sin(theta) * s * r
    seeds[i] = rand()
    sizes[i] = 1.4 + rand() * 3.2
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

  const uniforms = {
    uTime: { value: 0 },
    uDpr: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) },
    uColorA: { value: C(0x7fe9ff) },
    uColorB: { value: C(0xff9bd2) },
    uOpacity: { value: 0.55 },
  }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uDpr;
      varying float vSeed;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.22 + aSeed * 23.0) * 0.9;
        p.y += cos(uTime * 0.17 + aSeed * 17.0) * 0.7 + sin(uTime * 0.05) * 0.6;
        p.z += sin(uTime * 0.19 + aSeed * 31.0) * 0.9;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uDpr * (7.0 / max(1.5, -mv.z)), 1.0, 9.0 * uDpr);
        vSeed = aSeed;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      varying float vSeed;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a = pow(a, 2.2);
        vec3 col = mix(uColorA, uColorB, vSeed);
        gl_FragColor = vec4(col * a * uOpacity, a * uOpacity);
      }
    `,
  })

  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  return { points, uniforms }
}

/* ── Champ de warp (traînées de transition) ───────────────────── */

export interface WarpRig {
  lines: THREE.LineSegments
  uniforms: { uTime: { value: number }; uWarp: { value: number } }
}

export function createWarpField(): WarpRig {
  const count = 260
  const rand = rng(42)
  const positions = new Float32Array(count * 2 * 3)
  const ends = new Float32Array(count * 2)
  const seeds = new Float32Array(count * 2)

  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2
    const radius = 1.2 + Math.pow(rand(), 0.65) * 16
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius * 0.72
    const z = -rand() * 44
    const seed = rand()
    for (let k = 0; k < 2; k++) {
      const idx = i * 2 + k
      positions[idx * 3] = x
      positions[idx * 3 + 1] = y
      positions[idx * 3 + 2] = z
      ends[idx] = k
      seeds[idx] = seed
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('aEnd', new THREE.BufferAttribute(ends, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))

  const uniforms = { uTime: { value: 0 }, uWarp: { value: 0 } }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aEnd;
      attribute float aSeed;
      uniform float uTime;
      uniform float uWarp;
      varying float vSeed;
      varying float vEnd;
      void main() {
        float range = 44.0;
        float z = mod(position.z + uTime * 62.0 + range, range) - range;
        vec3 p = vec3(position.x, position.y, z - aEnd * (0.6 + uWarp * 11.0));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        vSeed = aSeed;
        vEnd = aEnd;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uWarp;
      varying float vSeed;
      varying float vEnd;
      void main() {
        vec3 a = vec3(0.45, 0.9, 1.0);
        vec3 b = vec3(1.0, 0.45, 0.8);
        vec3 col = mix(a, b, vSeed);
        float alpha = uWarp * (1.0 - vEnd * 0.75);
        gl_FragColor = vec4(col * (0.9 + uWarp * 1.6) * alpha, alpha);
      }
    `,
  })

  const lines = new THREE.LineSegments(geo, mat)
  lines.frustumCulled = false
  lines.renderOrder = 40
  lines.visible = false
  return { lines, uniforms }
}

/* ── Matières énergétiques ───────────────────────────────────── */

export interface EnergyCoreOptions {
  core: string
  mid: string
  edge: string
  amp?: number
  opacity?: number
}

export function createEnergyCoreMaterial(opts: EnergyCoreOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIgnite: { value: 1 },
      uCore: { value: C(opts.core) },
      uMid: { value: C(opts.mid) },
      uEdge: { value: C(opts.edge) },
      uAmp: { value: opts.amp ?? 0.22 },
      uOpacity: { value: opts.opacity ?? 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uIgnite;
      uniform float uAmp;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        vPos = position;
        float n = sin(position.x * 1.7 + uTime * 1.25) * sin(position.y * 1.9 - uTime * 1.05) * sin(position.z * 1.6 + uTime * 0.9);
        n += 0.5 * sin(position.x * 3.3 - uTime * 2.1 + position.y * 2.7) * sin(position.z * 3.1 + uTime * 1.7);
        n += 0.25 * sin(position.y * 5.2 + uTime * 2.6 + position.x * 4.4);
        vec3 displaced = position + normal * n * uAmp * (0.35 + uIgnite * 0.9);
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIgnite;
      uniform vec3 uCore;
      uniform vec3 uMid;
      uniform vec3 uEdge;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.1);
        float veins = 0.5 + 0.5 * sin(vPos.x * 3.1 + uTime * 1.5) * sin(vPos.y * 3.5 - uTime * 1.1) * sin(vPos.z * 2.9 + uTime * 0.8);
        float veins2 = 0.5 + 0.5 * sin(vPos.y * 6.8 + uTime * 2.2 + vPos.x * 5.1);
        vec3 col = mix(uEdge, uMid, veins);
        col += uCore * (pow(veins2, 3.0) * 0.85 + (1.0 - fres) * 0.5);
        col *= 0.28 + fres * 1.8;
        col *= uIgnite * uOpacity;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
}

export function createBeamMaterial(colorA: string, colorB: string, speed = 0.35, offset = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: C(colorA) },
      uColorB: { value: C(colorB) },
      uSpeed: { value: speed },
      uOffset: { value: offset },
      uPower: { value: 1 },
      uOpacity: { value: 1 },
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
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uSpeed;
      uniform float uOffset;
      uniform float uPower;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float t = fract(vUv.x * 2.0 - uTime * uSpeed + uOffset);
        float pulse = smoothstep(0.0, 0.09, t) * smoothstep(0.3, 0.06, t);
        float base = 0.3 + 0.22 * sin(vUv.x * 14.0 - uTime * 1.4 + uOffset * 6.2831);
        vec3 col = mix(uColorA, uColorB, pulse);
        float lum = (base * 0.55 + pulse * 2.8) * uPower;
        gl_FragColor = vec4(col * lum * uOpacity, lum * uOpacity);
      }
    `,
  })
}

export function createHologramMaterial(color: string, opacity = 0.5, scan = 1): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: C(color) },
      uOpacity: { value: opacity },
      uScan: { value: scan },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uScan;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
        float scan = 0.5 + 0.5 * sin(vUv.y * 90.0 - uTime * 2.4 * uScan);
        float sweep = smoothstep(0.92, 1.0, fract(vUv.y - uTime * 0.16 * uScan));
        float flicker = 0.9 + 0.1 * sin(uTime * 31.0 + vUv.x * 12.0);
        float alpha = (fres * 0.62 + scan * 0.05 + sweep * 0.22 + 0.035) * uOpacity * flicker;
        vec3 col = uColor * (0.55 + fres * 1.7 + sweep * 0.8 + scan * 0.2);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  })
}

export function createRadialGlowMaterial(color: string, opacity = 0.5, power = 2.6): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: C(color) },
      uOpacity: { value: opacity },
      uPower: { value: power },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPower;
      varying vec2 vUv;
      void main() {
        float d = length(vUv * 2.0 - 1.0);
        float g = pow(max(0.0, 1.0 - d), uPower);
        gl_FragColor = vec4(uColor * g * uOpacity, g * uOpacity);
      }
    `,
  })
}

export function createPortalMaterial(colA: string, colB: string, colC: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColA: { value: C(colA) },
      uColB: { value: C(colB) },
      uColC: { value: C(colC) },
      uIntensity: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColA;
      uniform vec3 uColB;
      uniform vec3 uColC;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float a = atan(p.y, p.x);
        float swirl = 0.5 + 0.5 * sin(a * 5.0 + r * 8.0 - uTime * 1.3 + sin(r * 6.0 - uTime) * 1.2);
        float swirl2 = 0.5 + 0.5 * sin(a * 11.0 - r * 13.0 + uTime * 0.8);
        float core = smoothstep(0.9, 0.0, r);
        float ring = smoothstep(0.58, 0.86, r) * smoothstep(1.0, 0.84, r);
        vec3 col = mix(uColA, uColB, swirl) * pow(core, 1.7) * 1.5;
        col += uColC * pow(swirl * swirl2, 2.0) * core * 1.6;
        col += vec3(1.0, 0.94, 0.86) * pow(core, 6.0) * 2.4;
        col += mix(uColB, uColC, swirl2) * ring * 0.9;
        float edge = smoothstep(1.0, 0.76, r);
        col *= edge * uIntensity;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
}

/* ── Particules orbitales ────────────────────────────────────── */

export interface OrbitParticlesOptions {
  count: number
  rMin: number
  rMax: number
  yMin?: number
  yMax?: number
  colorA: string
  colorB: string
  size?: number
  speed?: number
  opacity?: number
  wobble?: number
  flat?: boolean
}

export function createOrbitParticles(opts: OrbitParticlesOptions) {
  const {
    count,
    rMin,
    rMax,
    yMin = -0.4,
    yMax = 0.4,
    colorA,
    colorB,
    size = 1,
    speed = 1,
    opacity = 0.9,
    wobble = 0.25,
    flat = false,
  } = opts
  const rand = rng(count * 97 + 13)
  const angles = new Float32Array(count)
  const radii = new Float32Array(count)
  const ys = new Float32Array(count)
  const speeds = new Float32Array(count)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    angles[i] = rand() * Math.PI * 2
    radii[i] = rMin + Math.pow(rand(), flat ? 0.7 : 0.85) * (rMax - rMin)
    ys[i] = yMin + rand() * (yMax - yMin)
    speeds[i] = (0.18 + rand() * 0.4) * (rand() > 0.86 ? -0.7 : 1)
    sizes[i] = 0.9 + rand() * 2.4
    phases[i] = rand() * Math.PI * 2
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  geo.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1))
  geo.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1))
  geo.setAttribute('aY', new THREE.BufferAttribute(ys, 1))
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))

  const uniforms = {
    uTime: { value: 0 },
    uDpr: { value: Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1) },
    uColorA: { value: C(colorA) },
    uColorB: { value: C(colorB) },
    uSize: { value: size },
    uSpeed: { value: speed },
    uOpacity: { value: opacity },
    uWobble: { value: wobble },
    uPull: { value: 0 },
  }

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aAngle;
      attribute float aRadius;
      attribute float aY;
      attribute float aSpeed;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uDpr;
      uniform float uSpeed;
      uniform float uWobble;
      uniform float uSize;
      uniform float uPull;
      varying float vMix;
      varying float vFade;
      void main() {
        float ang = aAngle + uTime * aSpeed * uSpeed;
        float radius = aRadius * (1.0 - uPull * 0.35 * (0.5 + 0.5 * sin(aAngle * 5.0 + uTime * 0.6)));
        float y = aY + sin(uTime * 0.55 + aPhase) * uWobble;
        vec3 p = vec3(cos(ang) * radius, y, sin(ang) * radius);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aSize * uSize * uDpr * (9.5 / max(2.0, -mv.z)), 1.0, 10.0 * uDpr);
        vMix = clamp((aRadius - ${rMin.toFixed(2)}) / ${Math.max(0.001, rMax - rMin).toFixed(2)}, 0.0, 1.0);
        vFade = 0.65 + 0.35 * sin(uTime * 1.3 + aPhase * 2.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      varying float vMix;
      varying float vFade;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.0, length(p));
        a = pow(a, 2.1);
        vec3 col = mix(uColorA, uColorB, vMix);
        gl_FragColor = vec4(col * a * uOpacity * vFade * 1.4, a * uOpacity * vFade);
      }
    `,
  })

  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  return { points, uniforms }
}

/* ── Petits utilitaires ──────────────────────────────────────── */

/** Anneau fin additif (HDR) — à combiner avec le bloom. */
export function createAdditiveRing(radius: number, tube: number, color: string, opacity = 0.8, mult = 1.8): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  mat.color.set(color).multiplyScalar(mult)
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 168), mat)
  mesh.renderOrder = 5
  return mesh
}

/** Repère un éventuel contexte logiciel (SwiftShader) pour alléger le rendu. */
export function makeGlowSprite(color: string, size: number, opacity = 0.55, power = 2.4): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    createRadialGlowMaterial(color, opacity, power),
  )
  mesh.scale.setScalar(size)
  return mesh
}

export function makeEmissive(color: string, intensity = 2): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial()
  mat.color.set(color).multiplyScalar(intensity)
  mat.toneMapped = false
  return mat
}

export function makeMetal(color = 0x9fb2d6, roughness = 0.26, metalness = 0.94): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    envMapIntensity: 1.35,
  })
}
