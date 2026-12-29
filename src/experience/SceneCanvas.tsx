'use client'
import { useEffect, useRef } from 'react'
import { VoyageEngine, type FrameInfo } from '../three/VoyageEngine'
import { getZoneFactories } from '../three/zoneFactories'
import type { Quality } from '../three/zones/types'

interface SceneCanvasProps {
  quality: Quality
  initialProgress: number
  onEngine: (engine: VoyageEngine | null) => void
  onFirstFrame: () => void
  onFail: (reason: string) => void
  onFrame: (info: FrameInfo) => void
}

export default function SceneCanvas({
  quality,
  initialProgress,
  onEngine,
  onFirstFrame,
  onFail,
  onFrame,
}: SceneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const callbacks = useRef({ onEngine, onFirstFrame, onFail, onFrame })
  callbacks.current = { onEngine, onFirstFrame, onFail, onFrame }
  const initialRef = useRef(initialProgress)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let engine: VoyageEngine | null = null
    let cancelled = false

    try {
      engine = new VoyageEngine({
        canvas,
        quality,
        zoneFactories: getZoneFactories(),
        initialProgress: initialRef.current,
        onFrame: (info) => callbacks.current.onFrame(info),
        onFirstFrame: () => callbacks.current.onFirstFrame(),
        onContextLost: () => {
          engine?.dispose()
          engine = null
          callbacks.current.onEngine(null)
          callbacks.current.onFail('webgl-context-lost')
        },
      })
      engine.start()
      callbacks.current.onEngine(engine)
    } catch (err) {
      console.error('[SIGNAL] Initialisation WebGL impossible', err)
      callbacks.current.onFail(err instanceof Error ? err.message : 'webgl-init-failed')
    }

    return () => {
      cancelled = true
      void cancelled
      callbacks.current.onEngine(null)
      engine?.dispose()
      engine = null
    }
  }, [quality])

  return <canvas ref={canvasRef} className="voyage-canvas" aria-hidden="true" />
}
