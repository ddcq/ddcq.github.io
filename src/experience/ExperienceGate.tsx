'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import StaticVoyage from './StaticVoyage'
import BootCurtain from './BootCurtain'

const Experience = dynamic(() => import('./Experience'), { ssr: false })

type Mode = 'pending' | 'static' | 'immersive'

function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return false
    const lose = gl.getExtension('WEBGL_lose_context')
    lose?.loseContext()
    return true
  } catch {
    return false
  }
}

function detectMode(): Mode {
  if (typeof window === 'undefined') return 'static'
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) return 'static'
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (conn?.saveData) return 'static'
  if (!supportsWebGL2()) return 'static'
  return 'immersive'
}

/**
 * Porte d'entrée de la page d'accueil.
 * - SSR / no-JS : la version éditoriale `StaticVoyage` complète est dans le HTML.
 * - Client capable (WebGL2 + mouvement autorisé) : bascule vers l'expérience 3D,
 *   rideau de démarrage opaque jusqu'au premier rendu du canvas.
 * - Sinon (reduced-motion, saveData, pas de WebGL2, échec moteur) : la version
 *   statique reste affichée, sans rideau.
 */
export default function ExperienceGate() {
  const [mode, setMode] = useState<Mode>('pending')
  const [curtainMounted, setCurtainMounted] = useState(true)
  const [curtainOut, setCurtainOut] = useState(false)
  const timers = useRef<number[]>([])

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timers.current.push(id)
  }, [])

  useEffect(() => {
    const detected = detectMode()
    if (detected === 'static') {
      setMode('static')
      schedule(() => setCurtainOut(true), 80)
      schedule(() => setCurtainMounted(false), 1100)
    } else {
      setMode('immersive')
    }
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
    }
  }, [schedule])

  const handleReady = useCallback(() => {
    setCurtainOut(true)
    schedule(() => setCurtainMounted(false), 1000)
  }, [schedule])

  const handleFallback = useCallback(
    (reason: string) => {
      console.warn('[SIGNAL] Repli sur la version éditoriale :', reason)
      setMode('static')
      setCurtainOut(true)
      schedule(() => setCurtainMounted(false), 400)
    },
    [schedule],
  )

  return (
    <>
      <a className="skip-link" href={mode === 'immersive' ? '#awakening' : '#sv-main'}>
        Aller au contenu
      </a>
      {mode === 'immersive' ? <Experience onReady={handleReady} onFallback={handleFallback} /> : <StaticVoyage />}
      {curtainMounted && <BootCurtain out={curtainOut} />}
      <noscript>
        <style>{`[data-boot]{display:none!important}`}</style>
      </noscript>
    </>
  )
}
