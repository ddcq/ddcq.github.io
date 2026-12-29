import * as THREE from 'three'

/* ──────────────────────────────────────────────────────────────
 * Textures procédurales (aucun asset externe requis)
 * ────────────────────────────────────────────────────────────── */

const fract = (x: number) => x - Math.floor(x)
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

function hash3(x: number, y: number, z: number) {
  return fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123)
}

function vnoise(x: number, y: number, z: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = smooth(x - ix)
  const fy = smooth(y - iy)
  const fz = smooth(z - iz)

  const n000 = hash3(ix, iy, iz)
  const n100 = hash3(ix + 1, iy, iz)
  const n010 = hash3(ix, iy + 1, iz)
  const n110 = hash3(ix + 1, iy + 1, iz)
  const n001 = hash3(ix, iy, iz + 1)
  const n101 = hash3(ix + 1, iy, iz + 1)
  const n011 = hash3(ix, iy + 1, iz + 1)
  const n111 = hash3(ix + 1, iy + 1, iz + 1)

  const nx00 = n000 + (n100 - n000) * fx
  const nx10 = n010 + (n110 - n010) * fx
  const nx01 = n001 + (n101 - n001) * fx
  const nx11 = n011 + (n111 - n011) * fx
  const nxy0 = nx00 + (nx10 - nx00) * fy
  const nxy1 = nx01 + (nx11 - nx01) * fy
  return nxy0 + (nxy1 - nxy0) * fz
}

function fbm(x: number, y: number, z: number, octaves: number) {
  let amp = 0.5
  let sum = 0
  let norm = 0
  for (let i = 0; i < octaves; i++) {
    sum += amp * vnoise(x, y, z)
    norm += amp
    x = x * 2.03 + 11.7
    y = y * 2.03 + 4.3
    z = z * 2.03 + 7.9
    amp *= 0.5
  }
  return sum / norm
}

/**
 * Densité de nébuleuse équirectangulaire (R = bancs nuageux, G = filaments,
 * B = cœurs lumineux). Utilisée par le shader de ciel, recolorée par palette.
 */
export function createNebulaTexture(): THREE.DataTexture {
  const W = 512
  const H = 256
  const data = new Uint8Array(W * H * 4)

  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H
    const lat = (v - 0.5) * Math.PI
    const cl = Math.cos(lat)
    const sy = Math.sin(lat)
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W
      const lon = u * Math.PI * 2
      const dx = cl * Math.cos(lon)
      const dz = cl * Math.sin(lon)

      // bancs nuageux étirés en latitude
      const n1 = fbm(dx * 1.9 + 3.1, sy * 3.1 + 1.7, dz * 1.9 + 8.3, 4)
      const r = smooth(clamp01((n1 - 0.36) / 0.36))

      // filaments / volutes
      const n2 = fbm(dx * 3.5 + 9.1, sy * 3.0 + 2.3, dz * 3.5 + 5.5, 3)
      const g = Math.pow(clamp01((n2 - 0.43) / 0.34), 1.35) * (0.35 + 0.65 * r)

      // cœurs lumineux
      const n3 = fbm(dx * 2.6 + 21.7, sy * 4.2 + 8.1, dz * 2.6 + 13.3, 3)
      const b = Math.pow(clamp01((n3 - 0.5) / 0.3), 2.1)

      const i = (y * W + x) * 4
      data[i] = Math.round(r * 255)
      data[i + 1] = Math.round(g * 255)
      data[i + 2] = Math.round(b * 255)
      data[i + 3] = 255
    }
  }

  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  tex.colorSpace = THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

/** Petit générateur pseudo-aléatoire déterministe (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
