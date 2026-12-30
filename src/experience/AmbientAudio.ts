import { ReactiveSoundscape } from './ReactiveSoundscape'

/**
 * Musique de fond : « Deep Space Discovery » (fichier public/Deep Space Discovery.mp3)
 * + chaîne de filtres musicaux pilotée par la position du scroll et couche sonore réactive.
 * Désactivée par défaut ; activée uniquement par un geste explicite du visiteur.
 */
const MUSIC_URL = '/Deep%20Space%20Discovery.mp3'
const TARGET_VOLUME = 0.3
const FADE_IN_MS = 1800
const FADE_OUT_MS = 700

export interface FilterProfile {
  highpass: number
  lowpass: number
  lowGain: number
  midFreq: number
  midGain: number
  midQ: number
  highGain: number
  bandFreq: number
  bandQ: number
  bandWet: number
}

interface MusicFilterNodes {
  highpass: BiquadFilterNode
  lowshelf: BiquadFilterNode
  peaking: BiquadFilterNode
  highshelf: BiquadFilterNode
  lowpass: BiquadFilterNode
  bandpass: BiquadFilterNode
  mainGain: GainNode
  bandWet: GainNode
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerpLog = (a: number, b: number, t: number) => a * Math.pow(b / a, t)

function mixProfile(a: FilterProfile, b: FilterProfile, t: number): FilterProfile {
  return {
    highpass: lerpLog(a.highpass, b.highpass, t),
    lowpass: lerpLog(a.lowpass, b.lowpass, t),
    lowGain: lerp(a.lowGain, b.lowGain, t),
    midFreq: lerpLog(a.midFreq, b.midFreq, t),
    midGain: lerp(a.midGain, b.midGain, t),
    midQ: lerp(a.midQ, b.midQ, t),
    highGain: lerp(a.highGain, b.highGain, t),
    bandFreq: lerpLog(a.bandFreq, b.bandFreq, t),
    bandQ: lerp(a.bandQ, b.bandQ, t),
    bandWet: lerp(a.bandWet, b.bandWet, t),
  }
}

/*
 * Chaque chapitre possède un profil de départ et un profil d'arrivée : les
 * réglages évoluent donc continûment pendant le scroll, pas seulement au
 * changement de chapitre.
 *
 * 01 Le réveil      → d'un signal lointain et voilé vers une ouverture lumineuse
 * 02 Le créateur    → d'une chaleur claire vers une intimité feutrée et « voix »
 * 03 Les systèmes   → d'un son large vers une bande radio / machine très étroite
 * 04 L'archive      → du projet le plus récent (Lighthouse 2025) au plus ancien (2001)
 * 05 Le laboratoire → balayage du passe-bande et du médium d'un bord à l'autre
 * 06 L'horizon      → ouverture finale, graves libérés et aigus dégagés
 */
const CHAPTER_PROFILES: Array<{ start: FilterProfile; end: FilterProfile }> = [
  {
    start: {
      highpass: 220,
      lowpass: 1600,
      lowGain: -6,
      midFreq: 1200,
      midGain: -2,
      midQ: 0.8,
      highGain: -8,
      bandFreq: 900,
      bandQ: 2.2,
      bandWet: 0.35,
    },
    end: {
      highpass: 25,
      lowpass: 18000,
      lowGain: -1.5,
      midFreq: 2400,
      midGain: 2,
      midQ: 0.8,
      highGain: 5,
      bandFreq: 2200,
      bandQ: 0.7,
      bandWet: 0.02,
    },
  },
  {
    start: {
      highpass: 70,
      lowpass: 7500,
      lowGain: 3,
      midFreq: 850,
      midGain: 1.5,
      midQ: 0.8,
      highGain: -2,
      bandFreq: 700,
      bandQ: 0.9,
      bandWet: 0.1,
    },
    end: {
      highpass: 110,
      lowpass: 3800,
      lowGain: 5,
      midFreq: 1000,
      midGain: 4,
      midQ: 1.1,
      highGain: -5,
      bandFreq: 800,
      bandQ: 1.2,
      bandWet: 0.22,
    },
  },
  {
    start: {
      highpass: 150,
      lowpass: 7000,
      lowGain: -2,
      midFreq: 1400,
      midGain: 2.5,
      midQ: 1.2,
      highGain: -1,
      bandFreq: 1100,
      bandQ: 1.3,
      bandWet: 0.14,
    },
    end: {
      highpass: 420,
      lowpass: 2600,
      lowGain: -6,
      midFreq: 1450,
      midGain: 6.5,
      midQ: 1.8,
      highGain: -6,
      bandFreq: 1300,
      bandQ: 4,
      bandWet: 0.5,
    },
  },
  {
    start: {
      highpass: 55,
      lowpass: 14000,
      lowGain: 1.5,
      midFreq: 1600,
      midGain: 1,
      midQ: 0.8,
      highGain: 1.5,
      bandFreq: 1600,
      bandQ: 1.1,
      bandWet: 0.06,
    },
    end: {
      highpass: 480,
      lowpass: 1900,
      lowGain: 3,
      midFreq: 1000,
      midGain: 5,
      midQ: 1.7,
      highGain: -7,
      bandFreq: 1000,
      bandQ: 3.5,
      bandWet: 0.4,
    },
  },
  {
    start: {
      highpass: 120,
      lowpass: 2800,
      lowGain: 0,
      midFreq: 700,
      midGain: 3,
      midQ: 2.5,
      highGain: -2,
      bandFreq: 500,
      bandQ: 5,
      bandWet: 0.45,
    },
    end: {
      highpass: 60,
      lowpass: 12000,
      lowGain: 1,
      midFreq: 3200,
      midGain: 3.5,
      midQ: 2.5,
      highGain: 3,
      bandFreq: 3600,
      bandQ: 3.5,
      bandWet: 0.2,
    },
  },
  {
    start: {
      highpass: 150,
      lowpass: 5000,
      lowGain: 2,
      midFreq: 1400,
      midGain: 2,
      midQ: 1.2,
      highGain: -2,
      bandFreq: 1100,
      bandQ: 1.5,
      bandWet: 0.2,
    },
    end: {
      highpass: 24,
      lowpass: 19500,
      lowGain: 1,
      midFreq: 3200,
      midGain: 1.5,
      midQ: 0.7,
      highGain: 5.5,
      bandFreq: 2400,
      bandQ: 0.7,
      bandWet: 0.02,
    },
  },
]

const FILTER_INTENSITY = 9
const BANDWIDTH_FACTOR = 3

/**
 * Amplifie l'effet de tous les filtres ×9 par rapport aux profils de base :
 * bande passante rétrécie d'un facteur 9, gains et résonances multipliés par 9,
 * passe-bande poussé à 100 %. Les bornes gardent un signal audible malgré tout.
 */
function boostProfile(profile: FilterProfile): FilterProfile {
  let hp = clamp(profile.highpass * BANDWIDTH_FACTOR, 16, 3200)
  let lp = clamp(profile.lowpass / BANDWIDTH_FACTOR, 300, 19000)
  // Si les deux coupures se croisent, on garde une bande étroite centrée
  // sur la moyenne géométrique d'origine.
  if (hp * 1.6 > lp) {
    const center = Math.sqrt(hp * lp)
    hp = clamp(center / Math.sqrt(1.6), 16, 3200)
    lp = clamp(center * Math.sqrt(1.6), 300, 19000)
  }
  return {
    highpass: hp,
    lowpass: lp,
    lowGain: clamp(profile.lowGain * FILTER_INTENSITY, -36, 27),
    midFreq: profile.midFreq,
    midGain: clamp(profile.midGain * FILTER_INTENSITY, -36, 27),
    midQ: clamp(profile.midQ * FILTER_INTENSITY, 0.5, 24),
    highGain: clamp(profile.highGain * FILTER_INTENSITY, -36, 27),
    bandFreq: profile.bandFreq,
    bandQ: clamp(profile.bandQ * FILTER_INTENSITY, 0.5, 36),
    bandWet: Math.min(1, profile.bandWet * FILTER_INTENSITY),
  }
}

/** Profil de filtres pour une progression globale 0 → 6. */
export function profileAt(progress: number): FilterProfile {
  const p = clamp(progress, 0, 6)
  const chapter = Math.min(5, Math.floor(p))
  const u = clamp(p - chapter, 0, 1)
  const pair = CHAPTER_PROFILES[chapter] ?? CHAPTER_PROFILES[0]!
  let profile = mixProfile(pair.start, pair.end, u)

  if (chapter === 4) {
    // Le laboratoire : le balayage s'accentue au milieu du chapitre.
    const scan = Math.sin(u * Math.PI)
    profile = {
      ...profile,
      midGain: profile.midGain + scan * 1.5,
      midQ: profile.midQ + scan * 1.8,
      bandQ: profile.bandQ + scan * 2.8,
      bandWet: profile.bandWet + scan * 0.12,
    }
  }

  return boostProfile(profile)
}

export class AmbientAudio {
  private audio: HTMLAudioElement | null = null
  private fadeTimer: number | null = null
  private fadeToken = 0
  private on = false
  private sfx: ReactiveSoundscape | null = null
  private progress = 0

  // Chaîne Web Audio appliquée au MP3
  private ctx: AudioContext | null = null
  private sourceNode: MediaElementAudioSourceNode | null = null
  private filters: MusicFilterNodes | null = null
  private musicGain: GainNode | null = null
  private fallbackReason: string | null = null
  private lastFilterUpdate = 0
  private lastFilterProgress = -1

  get enabled() {
    return this.on
  }

  private ensure(): HTMLAudioElement {
    if (this.audio) return this.audio
    const audio = new Audio(MUSIC_URL)
    audio.loop = true
    audio.preload = 'auto'
    audio.volume = 0
    this.audio = audio
    return audio
  }

  private initMusicGraph(audio: HTMLAudioElement): boolean {
    if (this.ctx && this.sourceNode && this.filters && this.musicGain) return true
    if (this.fallbackReason) return false
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) {
      this.fallbackReason = 'AudioContext non supporté'
      return false
    }

    let ctx: AudioContext | null = null
    try {
      ctx = new Ctor()
      if (typeof ctx.createMediaElementSource !== 'function') {
        throw new Error('createMediaElementSource indisponible')
      }
      const source = ctx.createMediaElementSource(audio)

      const highpass = ctx.createBiquadFilter()
      highpass.type = 'highpass'
      highpass.Q.value = 0.7
      const lowshelf = ctx.createBiquadFilter()
      lowshelf.type = 'lowshelf'
      lowshelf.frequency.value = 220
      const peaking = ctx.createBiquadFilter()
      peaking.type = 'peaking'
      const highshelf = ctx.createBiquadFilter()
      highshelf.type = 'highshelf'
      highshelf.frequency.value = 4800
      const lowpass = ctx.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.Q.value = 0.7
      const bandpass = ctx.createBiquadFilter()
      bandpass.type = 'bandpass'

      const mainGain = ctx.createGain()
      const bandWet = ctx.createGain()
      const musicGain = ctx.createGain()
      musicGain.gain.value = 0.0001

      // Voie principale : passe-haut → graves → médiums → aigus → passe-bas
      source.connect(highpass)
      highpass.connect(lowshelf)
      lowshelf.connect(peaking)
      peaking.connect(highshelf)
      highshelf.connect(lowpass)
      lowpass.connect(mainGain)
      mainGain.connect(musicGain)

      // Voie parallèle : passe-bande résonant mélangé à la voie principale
      source.connect(bandpass)
      bandpass.connect(bandWet)
      bandWet.connect(musicGain)

      musicGain.connect(ctx.destination)

      this.ctx = ctx
      this.sourceNode = source
      this.filters = { highpass, lowshelf, peaking, highshelf, lowpass, bandpass, mainGain, bandWet }
      this.musicGain = musicGain
      this.lastFilterUpdate = 0
      this.lastFilterProgress = -1
      this.fallbackReason = null
      audio.volume = 1
      this.applyFilterTargets(true)
      return true
    } catch (error) {
      this.fallbackReason = error instanceof Error ? error.message : 'initialisation impossible'
      if (ctx) {
        void ctx.close().catch(() => undefined)
      }
      this.ctx = null
      this.sourceNode = null
      this.filters = null
      this.musicGain = null
      return false
    }
  }

  private applyFilterTargets(force = false) {
    const ctx = this.ctx
    const f = this.filters
    if (!ctx || !f) return
    const now = performance.now()
    if (!force && now - this.lastFilterUpdate < 50 && Math.abs(this.progress - this.lastFilterProgress) < 0.02) return
    this.lastFilterUpdate = now
    this.lastFilterProgress = this.progress

    const profile = profileAt(this.progress)
    const t = ctx.currentTime
    const glide = 0.5
    f.highpass.frequency.setTargetAtTime(profile.highpass, t, glide)
    f.lowpass.frequency.setTargetAtTime(profile.lowpass, t, glide)
    f.lowshelf.gain.setTargetAtTime(profile.lowGain, t, glide)
    f.peaking.frequency.setTargetAtTime(profile.midFreq, t, glide)
    f.peaking.gain.setTargetAtTime(profile.midGain, t, glide)
    f.peaking.Q.setTargetAtTime(profile.midQ, t, glide)
    f.highshelf.gain.setTargetAtTime(profile.highGain, t, glide)
    f.bandpass.frequency.setTargetAtTime(profile.bandFreq, t, glide)
    f.bandpass.Q.setTargetAtTime(profile.bandQ, t, glide)
    f.bandWet.gain.setTargetAtTime(profile.bandWet, t, glide)
    // Compense une partie des boosts positifs pour limiter la saturation.
    const maxBoost = Math.max(0, profile.lowGain, profile.midGain, profile.highGain)
    const compensation = Math.pow(10, -(maxBoost * 0.55) / 20)
    f.mainGain.gain.setTargetAtTime(compensation * (1 - profile.bandWet * 0.5), t, glide)
  }

  private currentVolume(): number {
    if (this.musicGain && this.ctx) return this.musicGain.gain.value
    return this.audio?.volume ?? 0
  }

  private setVolume(value: number) {
    const v = Math.min(1, Math.max(0, value))
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setValueAtTime(v, this.ctx.currentTime)
    } else if (this.audio) {
      this.audio.volume = v
    }
  }

  private fadeTo(target: number, duration: number, onDone?: () => void) {
    const audio = this.audio
    if (!audio) return
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer)
      this.fadeTimer = null
    }
    const token = ++this.fadeToken
    const from = this.currentVolume()
    const start = performance.now()
    const step = () => {
      if (token !== this.fadeToken || !this.audio) return
      const t = Math.min(1, (performance.now() - start) / duration)
      const eased = t * t * (3 - 2 * t)
      this.setVolume(from + (target - from) * eased)
      if (t >= 1) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer)
          this.fadeTimer = null
        }
        onDone?.()
      }
    }
    this.fadeTimer = window.setInterval(step, 30)
    step()
  }

  async enable(): Promise<boolean> {
    if (this.on) return true
    const audio = this.ensure()
    this.initMusicGraph(audio)
    if (this.ctx) {
      try {
        await this.ctx.resume()
      } catch {
        /* le contexte reprendra au prochain geste */
      }
    }
    try {
      await audio.play()
    } catch {
      return false
    }
    if (this.ctx && this.ctx.state !== 'running') {
      try {
        await this.ctx.resume()
      } catch {
        /* le graphique reste muet tant que le contexte est suspendu */
      }
    }
    this.on = true
    this.fadeTo(TARGET_VOLUME, FADE_IN_MS)
    if (!this.sfx) this.sfx = new ReactiveSoundscape()
    this.sfx.setProgress(this.progress)
    void this.sfx.start()
    return true
  }

  disable() {
    if (!this.on) return
    this.on = false
    this.sfx?.stop()
    const audio = this.audio
    if (!audio) return
    this.fadeTo(0, FADE_OUT_MS, () => {
      audio.pause()
    })
  }

  /** Progression globale du voyage (0 → 6) : filtre le MP3 et assombrit la nappe. */
  setProgress(progress: number) {
    this.progress = progress
    this.applyFilterTargets()
    this.sfx?.setProgress(progress)
  }

  /** Changement de chapitre : repli si aucune progression fine n'est fournie. */
  setMood(chapter: number) {
    this.setProgress(chapter)
  }

  setPointerMotion(speedPxPerSec: number, pan: number) {
    if (!this.on) return
    this.sfx?.setPointerMotion(speedPxPerSec, pan)
  }

  setScrollMotion(progress: number, velocityPxPerSec: number) {
    this.progress = progress
    this.applyFilterTargets()
    this.sfx?.setScrollMotion(progress, velocityPxPerSec)
  }

  dispose() {
    this.on = false
    this.sfx?.dispose()
    this.sfx = null
    this.fadeToken++
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer)
      this.fadeTimer = null
    }
    const audio = this.audio
    this.audio = null
    if (audio) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    const ctx = this.ctx
    this.ctx = null
    this.sourceNode = null
    this.filters = null
    this.musicGain = null
    this.fallbackReason = null
    if (ctx) {
      void ctx.close().catch(() => undefined)
    }
  }
}
