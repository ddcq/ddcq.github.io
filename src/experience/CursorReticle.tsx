'use client'

import { useEffect, useRef } from 'react'

/** Réticule lumineux discret qui suit le pointeur (fine pointer uniquement). */
export default function CursorReticle() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let tx = x
    let ty = y
    let raf = 0
    let visible = false

    const onMove = (e: PointerEvent) => {
      tx = e.clientX
      ty = e.clientY
      if (!visible) {
        visible = true
        x = tx
        y = ty
        el.classList.add('is-visible')
        raf = requestAnimationFrame(loop)
      }
    }
    const onOver = (e: Event) => {
      const target = e.target as Element | null
      const hot = Boolean(target?.closest?.('a, button, video, input, textarea, [role="button"]'))
      el.classList.toggle('is-hot', hot)
    }
    const onLeave = () => {
      visible = false
      el.classList.remove('is-visible')
      cancelAnimationFrame(raf)
      raf = 0
    }
    const loop = () => {
      if (!visible) return
      raf = requestAnimationFrame(loop)
      x += (tx - x) * 0.2
      y += (ty - y) * 0.2
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, true)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver, true)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <div ref={ref} className="cursor-signal" aria-hidden="true" />
}
