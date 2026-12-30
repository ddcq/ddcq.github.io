/**
 * Couche sonore réactive (Web Audio) : sons métalliques liés à la vitesse du
 * pointeur, craquements / whoosh liés à la vitesse de scroll, et nappe sombre
 * dont la hauteur et le filtrage suivent la position du scroll.
 * Activée uniquement avec la musique de fond (bouton son du HUD).
 */

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const MASTER_LEVEL = 1.3

interface DroneNodes {
  oscA: OscillatorNode
  oscB: OscillatorNode
  sub: OscillatorNode
  filter: BiquadFilterNode
  gain: GainNode
}

interface AirNodes {
  filter: BiquadFilterNode
  gain: GainNode
}

export class ReactiveSoundscape {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noiseBuffer: AudioBuffer | null = null
  private drone: DroneNodes | null = null
  private air: AirNodes | null = null
  private timer: number | null = null

  private active = false
  private progress = 0
  private pointerEnergy = 0
  private scrollEnergy = 0

  private lastMetal = -1
  private lastCrackle = -1
  private lastCreak = -1
  private lastWhoosh = -1
  private lastThump = -1

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2)
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    return buffer
  }

  private init(): boolean {
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return false

    let ctx: AudioContext
    try {
      ctx = new Ctor()
    } catch {
      return false
    }
    this.ctx = ctx

    const master = ctx.createGain()
    master.gain.value = 0.0001
    master.connect(ctx.destination)
    this.master = master

    const noise = this.buildNoiseBuffer(ctx)
    this.noiseBuffer = noise

    // ── Nappe sombre : hauteur et filtre asservis à la position de scroll ──
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 360
    filter.Q.value = 0.9

    const gain = ctx.createGain()
    gain.gain.value = 0.06
    filter.connect(gain).connect(master)

    const oscA = ctx.createOscillator()
    oscA.type = 'sawtooth'
    oscA.frequency.value = 65.41
    const gA = ctx.createGain()
    gA.gain.value = 0.2
    oscA.connect(gA).connect(filter)

    const oscB = ctx.createOscillator()
    oscB.type = 'triangle'
    oscB.frequency.value = 98.2
    oscB.detune.value = -7
    const gB = ctx.createGain()
    gB.gain.value = 0.42
    oscB.connect(gB).connect(filter)

    const sub = ctx.createOscillator()
    sub.type = 'sine'
    sub.frequency.value = 65.41
    const gSub = ctx.createGain()
    gSub.gain.value = 0.55
    sub.connect(gSub).connect(filter)

    oscA.start()
    oscB.start()
    sub.start()
    this.drone = { oscA, oscB, sub, filter, gain }

    // ── Souffle lié au mouvement du pointeur / au scroll ──
    const airSource = ctx.createBufferSource()
    airSource.buffer = noise
    airSource.loop = true

    const airFilter = ctx.createBiquadFilter()
    airFilter.type = 'bandpass'
    airFilter.frequency.value = 800
    airFilter.Q.value = 0.8

    const airGain = ctx.createGain()
    airGain.gain.value = 0
    airSource.connect(airFilter).connect(airGain).connect(master)
    airSource.start()
    this.air = { filter: airFilter, gain: airGain }

    this.applyDrone(0)
    return true
  }

  private applyDrone(glide = 0.7) {
    const ctx = this.ctx
    const drone = this.drone
    if (!ctx || !drone) return
    const p = clamp(this.progress / 6, 0, 1)
    const now = ctx.currentTime
    // Descente continue de ~10 demi-tons sur l'ensemble du voyage : de plus en plus sombre.
    const root = 65.41 * Math.pow(2, -0.7 * p)
    drone.oscA.frequency.setTargetAtTime(root, now, glide)
    drone.oscB.frequency.setTargetAtTime(root * 1.5, now, glide)
    drone.sub.frequency.setTargetAtTime(root, now, glide)
    drone.filter.frequency.setTargetAtTime(420 * Math.pow(150 / 420, p), now, glide)
    drone.gain.gain.setTargetAtTime(0.052 + p * 0.028, now, glide)
  }

  private routeToMaster(pan: number): AudioNode | null {
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return null
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner()
      panner.pan.value = clamp(pan, -1, 1)
      panner.connect(master)
      return panner
    }
    const g = ctx.createGain()
    g.connect(master)
    return g
  }

  /** Impact métallique : partiels inharmoniques filtrés en cloche / tôle. */
  private triggerMetal(intensity: number, pan: number, time: number) {
    const ctx = this.ctx
    const master = this.master
    const noise = this.noiseBuffer
    if (!ctx || !master) return

    const out = this.routeToMaster(pan)
    if (!out) return

    const p = clamp(this.progress / 6, 0, 1)
    const base = 300 + Math.random() * 220 - p * 70
    const ratios = [1, 2.01, 2.76, 4.07, 5.43]
    const weights = [1, 0.55, 0.4, 0.24, 0.16]
    const decay = 0.32 + intensity * 0.7 + Math.random() * 0.18
    const peak = 0.028 + intensity * 0.095

    for (let i = 0; i < ratios.length; i++) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      const freq = base * (ratios[i] ?? 1) * (1 + (Math.random() - 0.5) * 0.012)
      osc.frequency.setValueAtTime(freq, time)
      osc.frequency.exponentialRampToValueAtTime(freq * 0.996, time + decay)
      const g = ctx.createGain()
      const amp = Math.max(0.0002, peak * (weights[i] ?? 0.2))
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(amp, time + 0.006)
      g.gain.exponentialRampToValueAtTime(0.0001, time + decay * (0.55 + i * 0.12))
      osc.connect(g).connect(out)
      osc.start(time)
      osc.stop(time + decay + 0.05)
    }

    // Transitoire sec qui donne le « clic » métallique.
    if (noise) {
      const duration = 0.028
      const src = ctx.createBufferSource()
      src.buffer = noise
      const fill = ctx.createBiquadFilter()
      fill.type = 'bandpass'
      fill.frequency.value = 2200 + Math.random() * 1800
      fill.Q.value = 1.4
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(0.018 + intensity * 0.03, time + 0.002)
      g.gain.exponentialRampToValueAtTime(0.0001, time + duration)
      src.connect(fill).connect(g).connect(out)
      src.start(time, Math.random(), duration)
      src.stop(time + duration + 0.02)
    }
  }

  /** Craquements secs : rafales de bruit filtré façon grain / étincelles. */
  private triggerCrackle(intensity: number, time: number) {
    const ctx = this.ctx
    const master = this.master
    const noise = this.noiseBuffer
    if (!ctx || !master || !noise) return

    const out = this.routeToMaster(0)
    if (!out) return

    const bursts = 2 + Math.floor(intensity * 4)
    for (let i = 0; i < bursts; i++) {
      const offset = time + i * (0.016 + Math.random() * 0.032)
      const duration = 0.012 + Math.random() * 0.032
      const src = ctx.createBufferSource()
      src.buffer = noise
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 1100 + Math.random() * 3200
      filter.Q.value = 1.2 + Math.random() * 1.5
      const g = ctx.createGain()
      const amp = (0.012 + Math.random() * 0.034) * (0.45 + intensity * 0.85)
      g.gain.setValueAtTime(0.0001, offset)
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, amp), offset + 0.0015)
      g.gain.exponentialRampToValueAtTime(0.0001, offset + duration)
      src.connect(filter).connect(g).connect(out)
      const maxOffset = Math.max(0, noise.duration - duration - 0.01)
      src.start(offset, Math.random() * maxOffset, duration)
      src.stop(offset + duration + 0.02)
    }
  }

  /** Grincement / craquement long : bruit résonant + petite voix basse. */
  private triggerCreak(intensity: number, direction: number, time: number) {
    const ctx = this.ctx
    const master = this.master
    const noise = this.noiseBuffer
    if (!ctx || !master || !noise) return

    const out = this.routeToMaster((Math.random() - 0.5) * 0.5)
    if (!out) return

    const duration = 0.28 + Math.random() * 0.2
    const startFreq = 240 + Math.random() * 170
    const endFreq = startFreq * (direction >= 0 ? 0.68 : 1.42)

    const src = ctx.createBufferSource()
    src.buffer = noise
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 11
    band.frequency.setValueAtTime(startFreq, time)
    band.frequency.exponentialRampToValueAtTime(endFreq, time + duration * 0.8)
    const g = ctx.createGain()
    const amp = (0.028 + intensity * 0.05)
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(amp, time + 0.045)
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    src.connect(band).connect(g).connect(out)
    src.start(time, Math.random() * 0.8, duration + 0.05)
    src.stop(time + duration + 0.06)

    const low = ctx.createOscillator()
    low.type = 'triangle'
    const lf = 72 + Math.random() * 38
    low.frequency.setValueAtTime(lf, time)
    low.frequency.linearRampToValueAtTime(lf * 0.82, time + duration)
    const lg = ctx.createGain()
    lg.gain.setValueAtTime(0.0001, time)
    lg.gain.exponentialRampToValueAtTime(0.018 * intensity + 0.008, time + 0.04)
    lg.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    low.connect(lg).connect(out)
    low.start(time)
    low.stop(time + duration + 0.05)
  }

  /** Whoosh de scroll : bruit en bande passante balayée selon la direction. */
  private triggerWhoosh(intensity: number, direction: number, time: number) {
    const ctx = this.ctx
    const master = this.master
    const noise = this.noiseBuffer
    if (!ctx || !master || !noise) return

    const out = this.routeToMaster(direction >= 0 ? 0.22 : -0.22)
    if (!out) return

    const duration = 0.36 + intensity * 0.16
    const src = ctx.createBufferSource()
    src.buffer = noise
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 0.85
    const from = direction >= 0 ? 1250 : 240
    const to = direction >= 0 ? 260 : 1150
    band.frequency.setValueAtTime(from, time)
    band.frequency.exponentialRampToValueAtTime(to, time + duration)
    const g = ctx.createGain()
    const amp = 0.022 + intensity * 0.048
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(amp, time + 0.07)
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration)
    src.connect(band).connect(g).connect(out)
    src.start(time, Math.random() * 0.8, duration + 0.05)
    src.stop(time + duration + 0.06)
  }

  /** Coup sourd dans le grave lors d'un scroll très rapide. */
  private triggerDarkThump(intensity: number, time: number) {
    const ctx = this.ctx
    if (!ctx) return
    const out = this.routeToMaster(0)
    if (!out) return

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(66 + Math.random() * 10, time)
    osc.frequency.exponentialRampToValueAtTime(34, time + 0.42)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(0.06 + intensity * 0.07, time + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.55)
    osc.connect(g).connect(out)
    osc.start(time)
    osc.stop(time + 0.6)
  }

  private tick = () => {
    if (!this.active || !this.ctx) return
    this.pointerEnergy *= 0.84
    this.scrollEnergy *= 0.88
    if (this.pointerEnergy < 0.001) this.pointerEnergy = 0
    if (this.scrollEnergy < 0.001) this.scrollEnergy = 0

    if (this.air) {
      const now = this.ctx.currentTime
      const target = this.pointerEnergy * 0.046 + this.scrollEnergy * 0.028
      this.air.gain.gain.setTargetAtTime(target, now, 0.1)
      this.air.filter.frequency.setTargetAtTime(700 + this.pointerEnergy * 1300 + this.scrollEnergy * 700, now, 0.12)
    }
  }

  setProgress(progress: number) {
    this.progress = clamp(progress, 0, 6)
    if (this.active) this.applyDrone()
  }

  setPointerMotion(speedPxPerSec: number, pan: number) {
    if (!this.active || !this.ctx) return
    const intensity = clamp(speedPxPerSec / 2400, 0, 1)
    if (intensity <= 0) return
    this.pointerEnergy = Math.max(this.pointerEnergy, intensity)
    if (intensity < 0.07) return
    const now = this.ctx.currentTime
    const interval = 0.11 + (1 - intensity) * 0.17
    if (now - this.lastMetal >= interval) {
      this.lastMetal = now
      this.triggerMetal(intensity, clamp(pan, -1, 1), now)
    }
  }

  setScrollMotion(progress: number, velocityPxPerSec: number) {
    this.setProgress(progress)
    if (!this.active || !this.ctx) return
    const abs = Math.abs(velocityPxPerSec)
    const intensity = clamp(abs / 1600, 0, 1)
    if (intensity < 0.04) return
    this.scrollEnergy = Math.max(this.scrollEnergy, intensity)
    const direction = velocityPxPerSec >= 0 ? 1 : -1
    const now = this.ctx.currentTime

    const crackleInterval = 0.09 + (1 - intensity) * 0.16
    if (now - this.lastCrackle >= crackleInterval) {
      this.lastCrackle = now
      this.triggerCrackle(intensity, now)
    }

    if (intensity > 0.22 && now - this.lastCreak >= 0.26 + (1 - intensity) * 0.3) {
      this.lastCreak = now
      this.triggerCreak(intensity, direction, now)
    }

    if (intensity > 0.4 && now - this.lastWhoosh >= 0.3) {
      this.lastWhoosh = now
      this.triggerWhoosh(intensity, direction, now)
    }

    if (intensity > 0.68 && now - this.lastThump >= 0.55) {
      this.lastThump = now
      this.triggerDarkThump(intensity, now)
    }
  }

  async start() {
    if (this.active) return
    if (!this.ctx && !this.init()) return
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return
    try {
      await ctx.resume()
    } catch {
      return
    }
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now)
    master.gain.exponentialRampToValueAtTime(MASTER_LEVEL, now + 1.2)
    this.active = true
    this.applyDrone(0.4)
    if (this.timer === null) this.timer = window.setInterval(this.tick, 50)
  }

  stop() {
    if (!this.active) return
    this.active = false
    if (this.timer !== null) {
      window.clearInterval(this.timer)
      this.timer = null
    }
    this.pointerEnergy = 0
    this.scrollEnergy = 0
    const ctx = this.ctx
    const master = this.master
    const air = this.air
    if (!ctx || !master) return
    const now = ctx.currentTime
    if (air) air.gain.gain.setTargetAtTime(0, now, 0.05)
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.3)
  }

  dispose() {
    this.active = false
    if (this.timer !== null) {
      window.clearInterval(this.timer)
      this.timer = null
    }
    const ctx = this.ctx
    this.ctx = null
    this.master = null
    this.noiseBuffer = null
    this.drone = null
    this.air = null
    if (ctx) {
      void ctx.close().catch(() => undefined)
    }
  }
}
