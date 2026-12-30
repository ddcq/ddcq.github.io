'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { chapters } from './content'
import { TOTAL_WEIGHT, progressFromScroll, scrollForChapter, scrollToChapter } from './scroll'
import { publishChapterProgress } from './timelineBus'
import { AmbientAudio } from './AmbientAudio'
import Hud from './Hud'
import CursorReticle from './CursorReticle'
import ChapterAwakening from './chapters/ChapterAwakening'
import ChapterCreator from './chapters/ChapterCreator'
import ChapterSystems from './chapters/ChapterSystems'
import ChapterProjects from './chapters/ChapterProjects'
import ChapterLaboratory from './chapters/ChapterLaboratory'
import ChapterBeyond from './chapters/ChapterBeyond'
import type { VoyageEngine, FrameInfo } from '../three/VoyageEngine'
import type { Quality } from '../three/zones/types'

const SceneCanvas = dynamic(() => import('./SceneCanvas'), { ssr: false })

interface ExperienceProps {
  onReady: () => void
  onFallback: (reason: string) => void
}

function detectQuality(): Quality {
  try {
    const forced = new URLSearchParams(window.location.search).get('quality')
    if (forced === 'low' || forced === 'high') return forced
    const narrow = window.innerWidth < 860
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const cores = navigator.hardwareConcurrency ?? 8
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    const lowMem = typeof mem === 'number' && mem <= 4
    return narrow || (coarse && cores <= 6) || lowMem || cores <= 4 ? 'low' : 'high'
  } catch {
    return 'high'
  }
}

export default function Experience({ onReady, onFallback }: ExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<VoyageEngine | null>(null)
  const audioRef = useRef<AmbientAudio | null>(null)
  const pointerRef = useRef({ x: 0, y: 0, t: 0, active: false })
  const pctRef = useRef<HTMLSpanElement>(null)
  const chapterRef = useRef(0)
  const readyRef = useRef(false)

  const [chapter, setChapter] = useState(0)
  const [soundOn, setSoundOn] = useState(false)
  const quality = useMemo<Quality>(() => detectQuality(), [])

  /* ── Scroll : position → intention moteur ── */
  useEffect(() => {
    // lien profond (#projects, #laboratory…) : replacer le scroll avant le premier rendu 3D
    const hash = window.location.hash.slice(1)
    if (hash) {
      const idx = chapters.findIndex((c) => c.id === hash)
      if (idx > 0) window.scrollTo({ top: scrollForChapter(idx, 0), behavior: 'auto' })
    }

    let ticking = false
    let idleTimer = 0
    let lastY = window.scrollY
    let lastT = performance.now()
    const apply = () => {
      ticking = false
      const y = window.scrollY
      const now = performance.now()
      const p = progressFromScroll(y)
      engineRef.current?.setProgress(p)
      const dt = now - lastT
      const velocity = dt > 0 && dt < 400 ? (y - lastY) / (dt / 1000) : 0
      lastY = y
      lastT = now
      audioRef.current?.setScrollMotion(p, velocity)
      if (idleTimer) window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        audioRef.current?.setScrollMotion(progressFromScroll(window.scrollY), 0)
      }, 140)
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(apply)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    apply()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (idleTimer) window.clearTimeout(idleTimer)
    }
  }, [])

  /* ── Parallaxe pointeur (pointeur fin uniquement) ── */
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = (e.clientY / window.innerHeight) * 2 - 1
      engineRef.current?.setPointer(nx, ny)
      const now = performance.now()
      const prev = pointerRef.current
      if (prev.active) {
        const dt = now - prev.t
        if (dt > 0 && dt < 300) {
          const speed = Math.hypot(e.clientX - prev.x, e.clientY - prev.y) / (dt / 1000)
          audioRef.current?.setPointerMotion(speed, nx)
        }
      }
      pointerRef.current = { x: e.clientX, y: e.clientY, t: now, active: true }
    }
    const onLeave = () => {
      engineRef.current?.setPointer(0, 0)
      pointerRef.current.active = false
      audioRef.current?.setPointerMotion(0, 0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  /* ── Nettoyage audio ── */
  useEffect(() => {
    return () => {
      audioRef.current?.dispose()
      audioRef.current = null
    }
  }, [])

  /* ── Filet de sécurité : si la 3D n'a jamais produit d'image ── */
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!readyRef.current) onFallback('timeout-premier-rendu')
    }, 15000)
    return () => window.clearTimeout(t)
  }, [onFallback])

  const handleEngine = useCallback((engine: VoyageEngine | null) => {
    engineRef.current = engine
    if (engine) {
      engine.setProgress(progressFromScroll(window.scrollY), true)
    }
  }, [])

  const handleFirstFrame = useCallback(() => {
    if (readyRef.current) return
    readyRef.current = true
    onReady()
  }, [onReady])

  const handleFail = useCallback(
    (reason: string) => {
      onFallback(reason)
    },
    [onFallback],
  )

  const handleFrame = useCallback((info: FrameInfo) => {
    const root = rootRef.current
    if (root) {
      root.style.setProperty('--p', info.p.toFixed(4))
      root.style.setProperty('--warp', info.warp.toFixed(3))
    }
    if (pctRef.current) pctRef.current.textContent = `${Math.min(100, Math.round((info.p / 6) * 100))}%`
    publishChapterProgress(info.chapter, info.u)

    if (info.chapter !== chapterRef.current) {
      chapterRef.current = info.chapter
      setChapter(info.chapter)
      audioRef.current?.setProgress(info.p)
    }
  }, [])

  const goTo = useCallback((index: number, u = 0) => {
    scrollToChapter(index, u)
  }, [])

  const toggleSound = useCallback(async () => {
    if (!audioRef.current) audioRef.current = new AmbientAudio()
    const audio = audioRef.current
    if (audio.enabled) {
      audio.disable()
      setSoundOn(false)
      return
    }
    audio.setProgress(progressFromScroll(window.scrollY))
    const ok = await audio.enable()
    if (ok) setSoundOn(true)
  }, [])

  const meta = chapters[chapter] ?? chapters[0]
  const rootStyle = {
    '--accent': meta.accent,
    '--accent-2': meta.accentSoft,
  } as CSSProperties

  return (
    <div className="voyage" ref={rootRef} style={rootStyle} data-chapter={chapter}>
      <SceneCanvas
        quality={quality}
        initialProgress={0}
        onEngine={handleEngine}
        onFirstFrame={handleFirstFrame}
        onFail={handleFail}
        onFrame={handleFrame}
      />

      <div className="voyage-vignette" aria-hidden="true" />

      <main className="voyage-track" style={{ height: `${TOTAL_WEIGHT + 100}vh` }}>
        <div className="voyage-sticky">
          <ChapterAwakening active={chapter === 0} />
          <ChapterCreator active={chapter === 1} />
          <ChapterSystems active={chapter === 2} />
          <ChapterProjects active={chapter === 3} />
          <ChapterLaboratory active={chapter === 4} />
          <ChapterBeyond active={chapter === 5} />
        </div>
      </main>

      <div className="voyage-grain" aria-hidden="true" />
      <div className="voyage-flash" aria-hidden="true" />

      <Hud chapter={chapter} onNavigate={goTo} soundOn={soundOn} onToggleSound={toggleSound} pctRef={pctRef} />
      <CursorReticle />
    </div>
  )
}
