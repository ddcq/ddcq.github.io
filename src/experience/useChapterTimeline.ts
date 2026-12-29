'use client'

import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { gsap } from './gsap'
import { registerChapterProgress } from './timelineBus'

/**
 * Construit le timeline GSAP d'un chapitre et le pilote avec la progression
 * lissée du moteur 3D (u ∈ [0, 1]) — aucun ScrollTrigger nécessaire, la
 * chorégraphie DOM reste strictement synchrone avec la caméra.
 *
 * Le builder doit retourner un timeline d'une durée totale de 100 unités.
 */
export function useChapterTimeline(
  chapterIndex: number,
  sectionRef: RefObject<HTMLElement | null>,
  build: (q: gsap.utils.SelectorFunc, section: HTMLElement) => gsap.core.Timeline,
) {
  const buildRef = useRef(build)
  buildRef.current = build

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let lastU = -1
    let unregister: (() => void) | undefined
    let timeline: gsap.core.Timeline | null = null

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section)
      timeline = buildRef.current(q, section)
    }, section)

    if (timeline) {
      const tl = timeline as gsap.core.Timeline
      tl.pause()
      tl.progress(0, true)
      unregister = registerChapterProgress(chapterIndex, (u) => {
        if (Math.abs(u - lastU) < 0.00015 && u !== 0 && u !== 1) return
        lastU = u
        tl.progress(u)
      })
    }

    return () => {
      unregister?.()
      ctx.revert()
    }
  }, [chapterIndex, sectionRef])
}
