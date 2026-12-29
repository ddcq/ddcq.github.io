import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import {
  createDustField,
  createEnvironmentMap,
  createSky,
  createStarfield,
  createWarpField,
  disposeObject,
} from './materials'
import { createNebulaTexture } from './textures'
import { clamp, damp } from './camera'
import type { Quality, UpdateContext, ViewInfo, Zone } from './zones/types'

export interface FrameInfo {
  p: number
  chapter: number
  u: number
  warp: number
  fps: number
}

export interface VoyageEngineOptions {
  canvas: HTMLCanvasElement
  quality: Quality
  zoneFactories: Array<(quality: Quality) => Zone>
  bloomByChapter?: number[]
  initialProgress?: number
  onFrame?: (info: FrameInfo) => void
  onFirstFrame?: () => void
  onContextLost?: () => void
}

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uWarp: { value: 0 },
    uFlash: { value: 0 },
    uAberration: { value: 0.0016 },
    uGrain: { value: 0.028 },
    uVignette: { value: 0.72 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uWarp;
    uniform float uFlash;
    uniform float uAberration;
    uniform float uGrain;
    uniform float uVignette;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv;
      vec2 c = uv - 0.5;
      float r2 = dot(c, c);
      vec2 dir = c * (uAberration * (0.45 + r2 * 3.2) + uWarp * 0.016);
      float cr = texture2D(tDiffuse, uv + dir).r;
      float cg = texture2D(tDiffuse, uv).g;
      float cb = texture2D(tDiffuse, uv - dir).b;
      vec3 col = vec3(cr, cg, cb);

      // légère pression des noirs vers le bleu profond
      col = max(col, vec3(0.0));
      col += vec3(0.004, 0.006, 0.016) * (1.0 - smoothstep(0.0, 0.4, dot(col, vec3(0.3))));

      // vignettage
      float vig = smoothstep(1.15, 0.28, length(c) * 1.35);
      col *= mix(1.0, vig, uVignette);

      // grain filmique animé
      float n = hash(uv * vec2(1733.0, 977.0) + fract(uTime * 31.7) * 71.3) - 0.5;
      col += n * uGrain * (0.65 + 0.35 * (1.0 - r2));

      // flash de warp (dominante cyan/blanc)
      col += vec3(0.55, 0.85, 1.0) * uFlash;
      col += vec3(1.0) * uFlash * uFlash * 0.4;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
}

export class VoyageEngine {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private composer: EffectComposer
  private renderPass: RenderPass
  private bloomPass: UnrealBloomPass
  private gradePass: ShaderPass
  private outputPass: OutputPass

  private sky: ReturnType<typeof createSky>
  private stars: THREE.Group
  private starUniforms: ReturnType<typeof createStarfield>['uniforms']
  private dust: ReturnType<typeof createDustField>
  private warpRig: ReturnType<typeof createWarpField>
  private envMap: THREE.Texture

  private zoneFactories: Array<(quality: Quality) => Zone>
  private zones: Array<Zone | null> = []
  private activeChapter = -1
  private bloomByChapter: number[]

  private quality: Quality
  private view: ViewInfo
  private width = 1
  private height = 1
  private basePR: number
  private dprScale = 1

  private targetP: number
  private smoothP: number
  private pointerTarget = new THREE.Vector2(0, 0)
  private pointer = new THREE.Vector2(0, 0)
  private time = 0
  private warp = 0

  private running = false
  private disposed = false
  private raf = 0
  private lastTime = 0
  private firstFrameSent = false

  private frameAcc = 0
  private frameCount = 0
  private fpsAvg = 60
  private qualityCooldown = 0

  private resizeObserver: ResizeObserver | null = null
  private onVisibility = () => {
    if (document.hidden) {
      this.pauseLoop()
    } else if (this.running && !this.raf) {
      this.lastTime = performance.now()
      this.raf = requestAnimationFrame(this.loop)
    }
  }
  private onContextLost = (e: Event) => {
    e.preventDefault()
    this.pauseLoop()
    this.opts.onContextLost?.()
  }

  constructor(private opts: VoyageEngineOptions) {
    const { canvas, quality } = opts
    this.quality = quality
    this.zoneFactories = opts.zoneFactories
    this.zones = new Array(opts.zoneFactories.length).fill(null)
    this.bloomByChapter = opts.bloomByChapter ?? [0.7, 0.6, 0.7, 0.72, 0.66, 0.74]

    this.width = Math.max(1, canvas.clientWidth || window.innerWidth)
    this.height = Math.max(1, canvas.clientHeight || window.innerHeight)
    this.view = {
      width: this.width,
      height: this.height,
      aspect: this.width / this.height,
      isNarrow: this.width / this.height < 0.82,
    }

    this.basePR = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 1.75 : 1.2)

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: quality === 'high',
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    })
    this.renderer.setClearColor(0x03040c, 1)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.08
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.setPixelRatio(this.basePR)
    this.renderer.setSize(this.width, this.height, false)

    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 800)
    this.camera.position.set(0, 0, 40)
    this.scene.add(this.camera)

    this.envMap = createEnvironmentMap(this.renderer)
    this.scene.environment = this.envMap

    const nebulaTex = createNebulaTexture()
    this.sky = createSky(nebulaTex)
    this.scene.add(this.sky.group)

    const starRig = createStarfield(quality === 'high' ? 2400 : 1100, 250, 3)
    this.stars = new THREE.Group()
    this.stars.add(starRig.points)
    this.starUniforms = starRig.uniforms
    this.scene.add(this.stars)

    this.dust = createDustField(quality === 'high' ? 520 : 200, 22, 9)
    this.stars.add(this.dust.points)
    this.scene.add(this.dust.points)

    this.warpRig = createWarpField()
    this.camera.add(this.warpRig.lines)

    // Post-processing
    this.composer = new EffectComposer(this.renderer)
    this.composer.renderTarget1.samples = quality === 'high' ? 4 : 0
    this.composer.renderTarget2.samples = quality === 'high' ? 4 : 0

    this.renderPass = new RenderPass(this.scene, this.camera)
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(this.width, this.height), 0.72, 0.56, 0.68)
    this.gradePass = new ShaderPass(GradeShader)
    this.outputPass = new OutputPass()

    this.composer.addPass(this.renderPass)
    this.composer.addPass(this.bloomPass)
    this.composer.addPass(this.gradePass)
    this.composer.addPass(this.outputPass)
    this.composer.setPixelRatio(this.basePR)
    this.composer.setSize(this.width, this.height)

    const initialP = clamp(opts.initialProgress ?? 0, 0, this.zoneFactories.length)
    this.targetP = initialP
    this.smoothP = initialP

    const canvasEl = this.renderer.domElement
    canvasEl.addEventListener('webglcontextlost', this.onContextLost, false)
    document.addEventListener('visibilitychange', this.onVisibility)

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect
        if (rect && rect.width > 0 && rect.height > 0) this.resize(rect.width, rect.height)
      })
      this.resizeObserver.observe(canvasEl)
    }

    // compile la première zone immédiatement
    this.activateChapter(this.currentChapterFor(this.smoothP), true)
  }

  /* ── Cycle de vie ── */

  start() {
    if (this.running || this.disposed) return
    this.running = true
    this.lastTime = performance.now()
    if (!document.hidden) {
      this.raf = requestAnimationFrame(this.loop)
    }
  }

  stop() {
    this.running = false
    this.pauseLoop()
  }

  private pauseLoop() {
    if (this.raf) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
  }

  setProgress(p: number, immediate = false) {
    const N = this.zoneFactories.length
    this.targetP = clamp(p, 0, N)
    if (immediate) this.smoothP = this.targetP
  }

  setPointer(x: number, y: number) {
    this.pointerTarget.set(clamp(x, -1, 1), clamp(y, -1, 1))
  }

  resize(width: number, height: number) {
    if (this.disposed) return
    this.width = Math.max(1, Math.round(width))
    this.height = Math.max(1, Math.round(height))
    this.view = {
      width: this.width,
      height: this.height,
      aspect: this.width / this.height,
      isNarrow: this.width / this.height < 0.82,
    }
    this.applySize()
  }

  private applySize() {
    const pr = this.basePR * this.dprScale
    this.renderer.setPixelRatio(pr)
    this.renderer.setSize(this.width, this.height, false)
    this.composer.setPixelRatio(pr)
    this.composer.setSize(this.width, this.height)
    this.camera.aspect = this.width / this.height
    this.camera.updateProjectionMatrix()
    const dprUniform = Math.min(2, pr)
    this.starUniforms.uDpr.value = dprUniform
    this.dust.uniforms.uDpr.value = dprUniform
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.stop()
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost, false)
    this.resizeObserver?.disconnect()
    for (const zone of this.zones) zone?.dispose()
    this.zones = []
    disposeObject(this.sky.group)
    disposeObject(this.stars)
    disposeObject(this.dust.points)
    disposeObject(this.warpRig.lines)
    this.bloomPass.dispose()
    this.gradePass.dispose()
    this.outputPass.dispose()
    this.composer.dispose()
    this.envMap.dispose()
    this.renderer.dispose()
  }

  /* ── Zones ── */

  private currentChapterFor(p: number) {
    const N = this.zoneFactories.length
    return clamp(Math.floor(p + 1e-6), 0, N - 1)
  }

  private ensureZone(index: number): Zone | null {
    if (index < 0 || index >= this.zoneFactories.length) return null
    let zone = this.zones[index]
    if (!zone) {
      zone = this.zoneFactories[index](this.quality)
      this.zones[index] = zone
      zone.group.visible = false
      this.scene.add(zone.group)
    }
    return zone
  }

  private activateChapter(index: number, force = false) {
    if (!force && index === this.activeChapter) return
    this.activeChapter = index
    const zone = this.ensureZone(index)
    if (!zone) return
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i]
      if (z) z.group.visible = i === index
    }
    // précharge les voisins pour fluidifier les transitions
    if (index > 0) this.ensureZone(index - 1)
    if (index < this.zoneFactories.length - 1) this.ensureZone(index + 1)
  }

  /* ── Boucle ── */

  private loop = (now: number) => {
    if (!this.running || this.disposed) return
    this.raf = requestAnimationFrame(this.loop)
    const rawDt = (now - this.lastTime) / 1000
    this.lastTime = now
    const dt = clamp(rawDt, 0.001, 0.05)
    this.time += dt

    this.update(dt)
    this.composer.render()

    // mesure fps + ajustement adaptatif du DPR
    this.frameAcc += rawDt
    this.frameCount++
    if (this.frameAcc >= 1.1) {
      const avg = this.frameAcc / Math.max(1, this.frameCount)
      this.fpsAvg = 1 / Math.max(avg, 0.001)
      this.frameAcc = 0
      this.frameCount = 0
      this.qualityCooldown -= 1.1
      if (this.time > 3 && this.qualityCooldown <= 0) {
        if (this.fpsAvg < 36 && this.dprScale > 0.68) {
          this.dprScale = Math.max(0.68, this.dprScale * 0.84)
          this.qualityCooldown = 3
          this.applySize()
        } else if (this.fpsAvg > 56 && this.dprScale < 1) {
          this.dprScale = Math.min(1, this.dprScale + 0.08)
          this.qualityCooldown = 4
          this.applySize()
        }
      }
    }

    if (!this.firstFrameSent) {
      this.firstFrameSent = true
      this.opts.onFirstFrame?.()
    }
  }

  private update(dt: number) {
    const N = this.zoneFactories.length
    this.smoothP = damp(this.smoothP, this.targetP, 5.2, dt)
    if (Math.abs(this.smoothP - this.targetP) < 0.0003) this.smoothP = this.targetP

    const p = clamp(this.smoothP, 0, N)
    const chapter = this.currentChapterFor(p)
    const u = clamp(p - chapter, 0, 1)

    // warp aux frontières de chapitres
    const nearest = Math.round(p)
    let warp = 0
    if (nearest >= 1 && nearest <= N - 1) {
      const dist = Math.abs(p - nearest)
      const W = 0.052
      if (dist < W) warp = 0.5 + 0.5 * Math.cos((Math.PI * dist) / W)
    }
    this.warp = warp

    if (chapter !== this.activeChapter) this.activateChapter(chapter)
    if (u > 0.88 && chapter < N - 1) this.ensureZone(chapter + 1)
    if (u < 0.12 && chapter > 0) this.ensureZone(chapter - 1)

    const zone = this.zones[chapter] as Zone

    // pointeur lissé
    this.pointer.x = damp(this.pointer.x, this.pointerTarget.x, 3.6, dt)
    this.pointer.y = damp(this.pointer.y, this.pointerTarget.y, 3.6, dt)

    // pose caméra
    const pose = zone.camera(u, this.view)
    const dist = pose.pos.distanceTo(pose.look)
    const k = clamp(dist * 0.03, 0.18, 1.0)
    pose.pos.x += this.pointer.x * k
    pose.pos.y += -this.pointer.y * k * 0.65

    if (warp > 0.001) {
      const fwd = pose.look.clone().sub(pose.pos).normalize()
      pose.pos.addScaledVector(fwd, warp * 2.4)
      pose.fov += warp * 10
      pose.roll += warp * 0.1
    }

    this.camera.position.copy(pose.pos)
    this.camera.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0)
    this.camera.lookAt(pose.look)
    if (Math.abs(this.camera.fov - pose.fov) > 0.01) {
      this.camera.fov = pose.fov
      this.camera.updateProjectionMatrix()
    }
    if (warp > 0.01) {
      const sh = warp * 0.045
      this.camera.position.x += Math.sin(this.time * 47.0) * sh
      this.camera.position.y += Math.cos(this.time * 53.0) * sh
    }

    const ctx: UpdateContext = {
      time: this.time,
      dt,
      u,
      pointer: this.pointer,
      cameraPos: this.camera.position,
      quality: this.quality,
      view: this.view,
    }
    zone.update(ctx)

    // ciel & étoiles suivent la caméra
    const pal = zone.palette
    const skyU = this.sky.uniforms
    this.sky.group.position.copy(this.camera.position)
    skyU.uTime.value = this.time
    skyU.uDeep.value.lerp(new THREE.Color(pal.deep), 1 - Math.exp(-2.0 * dt))
    skyU.uColA.value.lerp(new THREE.Color(pal.a), 1 - Math.exp(-2.0 * dt))
    skyU.uColB.value.lerp(new THREE.Color(pal.b), 1 - Math.exp(-2.0 * dt))
    skyU.uColC.value.lerp(new THREE.Color(pal.c), 1 - Math.exp(-2.0 * dt))
    skyU.uIntensity.value = 1 + warp * 0.25
    skyU.uFlash.value = warp * 0.05

    this.stars.position.copy(this.camera.position)
    this.stars.rotation.y = this.time * 0.003
    this.starUniforms.uTime.value = this.time
    this.starUniforms.uOpacity.value = 1 - warp * 0.3

    this.dust.points.position.copy(this.camera.position)
    this.dust.uniforms.uTime.value = this.time
    this.dust.uniforms.uColorA.value.lerp(new THREE.Color(pal.b), 1 - Math.exp(-2.0 * dt))
    this.dust.uniforms.uColorB.value.lerp(new THREE.Color(pal.c), 1 - Math.exp(-2.0 * dt))
    this.dust.uniforms.uOpacity.value = 0.5 + warp * 0.3

    // warp 3D
    this.warpRig.lines.visible = warp > 0.008
    this.warpRig.uniforms.uTime.value = this.time
    this.warpRig.uniforms.uWarp.value = warp

    // post-processing
    const bloomBase = this.bloomByChapter[Math.min(chapter, this.bloomByChapter.length - 1)] ?? 0.8
    this.bloomPass.strength = damp(this.bloomPass.strength, bloomBase + warp * 0.28, 3, dt)
    const gradeU = this.gradePass.uniforms
    gradeU.uTime.value = this.time
    gradeU.uWarp.value = warp
    gradeU.uFlash.value = warp * 0.14
    gradeU.uAberration.value = 0.0016 + warp * 0.006

    this.opts.onFrame?.({ p, chapter, u, warp, fps: this.fpsAvg })
  }
}
