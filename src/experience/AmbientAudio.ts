/**
 * Nappe sonore générative (Web Audio) — aucune ressource audio externe.
 * Désactivée par défaut ; activée uniquement par un geste explicite du visiteur.
 */
export class AmbientAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private filter: BiquadFilterNode | null = null
  private lfos: OscillatorNode[] = []
  private on = false

  get enabled() {
    return this.on
  }

  private build() {
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return false
    const ctx = new Ctor()
    this.ctx = ctx

    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    this.master = master

    // filtre principal (nappe) — assombrit / éclaircit selon le chapitre
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    filter.Q.value = 0.6
    filter.connect(master)
    this.filter = filter

    // drone profond : accord ouvert A / E / C / G
    const droneDefs: Array<[number, OscillatorType, number, number]> = [
      [55, 'sine', 0.34, 0.05],
      [82.41, 'triangle', 0.2, 0.07],
      [130.81, 'sine', 0.12, 0.09],
      [164.81, 'sine', 0.08, 0.11],
      [220, 'sine', 0.045, 0.13],
    ]
    for (const [freq, type, gainValue, lfoRate] of droneDefs) {
      const osc = ctx.createOscillator()
      osc.type = type
      osc.frequency.value = freq
      osc.detune.value = (Math.random() - 0.5) * 8
      const g = ctx.createGain()
      g.gain.value = gainValue
      osc.connect(g).connect(filter)
      osc.start()

      // respiration lente du partiel
      const lfo = ctx.createOscillator()
      lfo.frequency.value = lfoRate
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = gainValue * 0.45
      lfo.connect(lfoGain).connect(g.gain)
      lfo.start()
      this.lfos.push(lfo)
    }

    // souffle spatial (bruit filtré)
    const length = ctx.sampleRate * 4
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.2
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true
    const noiseFilter = ctx.createBiquadFilter()
    noiseFilter.type = 'bandpass'
    noiseFilter.frequency.value = 520
    noiseFilter.Q.value = 0.9
    const noiseGain = ctx.createGain()
    noiseGain.gain.value = 0.16
    noise.connect(noiseFilter).connect(noiseGain).connect(master)
    noise.start()

    const noiseLfo = ctx.createOscillator()
    noiseLfo.frequency.value = 0.06
    const noiseLfoGain = ctx.createGain()
    noiseLfoGain.gain.value = 180
    noiseLfo.connect(noiseLfoGain).connect(noiseFilter.frequency)
    noiseLfo.start()
    this.lfos.push(noiseLfo)

    return true
  }

  async enable(): Promise<boolean> {
    if (this.on) return true
    if (!this.ctx && !this.build()) return false
    const ctx = this.ctx
    if (!ctx || !this.master) return false
    try {
      await ctx.resume()
    } catch {
      return false
    }
    const now = ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
    this.master.gain.exponentialRampToValueAtTime(0.2, now + 2.2)
    this.on = true
    return true
  }

  disable() {
    if (!this.ctx || !this.master) return
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now)
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)
    this.on = false
  }

  /** Ajuste la couleur sonore selon le chapitre (0 → 5). */
  setMood(chapter: number) {
    if (!this.ctx || !this.filter) return
    const freqs = [520, 640, 760, 600, 700, 480]
    const target = freqs[Math.max(0, Math.min(freqs.length - 1, chapter))] ?? 520
    this.filter.frequency.setTargetAtTime(target, this.ctx.currentTime, 1.4)
  }

  dispose() {
    this.disable()
    for (const lfo of this.lfos) {
      try {
        lfo.stop()
      } catch {
        /* déjà arrêté */
      }
    }
    this.lfos = []
    const ctx = this.ctx
    this.ctx = null
    this.master = null
    this.filter = null
    if (ctx) {
      window.setTimeout(() => {
        void ctx.close().catch(() => undefined)
      }, 1000)
    }
  }
}
