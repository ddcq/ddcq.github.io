'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { chapters, systemClusters } from '../content'
import { useChapterTimeline } from '../useChapterTimeline'
import { gsap } from '../gsap'
import { registerChapterProgress } from '../timelineBus'
import { scrollToChapter } from '../scroll'

const meta = chapters[2]
const COUNT = systemClusters.length
const SEG = 100 / COUNT

export default function ChapterSystems({ active }: { active: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const stepperRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)

  useChapterTimeline(2, sectionRef, (q) => {
    const panels = q('.sys-panel')
    const tl = gsap.timeline()
    tl.to({}, { duration: 100 }, 0)

    panels.forEach((panel, k) => {
      const start = k * SEG
      const chips = panel.querySelectorAll('.chip')
      if (k === 0) {
        gsap.set(panel, { autoAlpha: 1, y: 0 })
      } else {
        gsap.set(panel, { autoAlpha: 0, y: 44 })
        tl.to(panel, { autoAlpha: 1, y: 0, duration: 2.4, ease: 'power2.out' }, start - 3)
      }
      tl.fromTo(
        chips,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.22, ease: 'power2.out' },
        k === 0 ? 0 : start - 0.6,
      )
      if (k < COUNT - 1) {
        tl.to(panel, { autoAlpha: 0, y: -34, duration: 2.4, ease: 'power2.in' }, start + SEG * 0.7)
      }
    })

    return tl
  })

  // Synchronise l'étape active (onglets + accessibilité) avec la progression du chapitre
  useEffect(() => {
    const unregister = registerChapterProgress(2, (u) => {
      const next = Math.min(COUNT - 1, Math.max(0, Math.floor(Math.min(0.9999, u) * COUNT + 0.35)))
      setStep((prev) => (prev === next ? prev : next))
    })
    return unregister
  }, [])

  // Garde l'onglet actif visible dans le stepper scrollable (mobile)
  useEffect(() => {
    const el = stepperRef.current
    if (!el) return
    const btn = el.querySelector<HTMLElement>('[aria-current="step"]')
    if (!btn) return
    const target = btn.offsetLeft - (el.clientWidth - btn.offsetWidth) / 2
    el.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
  }, [step])

  const goToStep = useCallback((i: number) => {
    scrollToChapter(2, (i + 0.3) / COUNT)
  }, [])

  return (
    <section
      ref={sectionRef}
      id={meta.id}
      className="ch-section"
      data-active={active ? 'true' : 'false'}
      aria-labelledby="sys-title"
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <div className="ch-stage">
        <div className="ch-scrim" aria-hidden="true" />
        <span className="ch-ghost" aria-hidden="true">
          03
        </span>
        <div className="ch-overlay">
          {/* Stepper : 5 systèmes */}
          <div ref={stepperRef} className="sys-stepper" role="group" aria-label="Systèmes — naviguer entre les étapes">
            {systemClusters.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className="sys-step-btn"
                style={{ '--step-color': c.accent } as React.CSSProperties}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => goToStep(i)}
              >
                <i>{c.index}</i>
                {c.name}
              </button>
            ))}
          </div>

          {/* Panneaux des 5 systèmes */}
          {systemClusters.map((c) => (
            <div key={c.id} className="beat sys-panel beat--interactive" style={{ '--step-color': c.accent } as React.CSSProperties}>
              <p className="sys-panel-code">{c.code}</p>
              <h2 id={c.id === 'frontend' ? 'sys-title' : undefined} className="sys-panel-name">
                {c.name}
              </h2>
              <p className="sys-panel-tagline">{c.tagline}</p>
              <p className="sys-panel-desc">{c.description}</p>
              <div className="chips">
                {c.techs.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
