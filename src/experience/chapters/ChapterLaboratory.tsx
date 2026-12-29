'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from '../icons'
import { chapters, labExhibits } from '../content'
import { useChapterTimeline } from '../useChapterTimeline'
import { gsap } from '../gsap'
import { registerChapterProgress } from '../timelineBus'
import { scrollToChapter } from '../scroll'

const meta = chapters[4]
const COUNT = labExhibits.length
const SEG = 100 / COUNT

const STATUS_COLORS: Record<string, string> = {
  released: '#3ee6c4',
  prototype: '#ffc857',
  research: '#b388ff',
}

export default function ChapterLaboratory({ active }: { active: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [current, setCurrent] = useState(0)

  useChapterTimeline(4, sectionRef, (q) => {
    const panels = q('.lab-panel')
    const tl = gsap.timeline()
    tl.to({}, { duration: 100 }, 0)

    panels.forEach((panel, k) => {
      const start = k * SEG
      if (k === 0) {
        gsap.set(panel, { autoAlpha: 1, y: 0 })
      } else {
        gsap.set(panel, { autoAlpha: 0, y: 46 })
        tl.to(panel, { autoAlpha: 1, y: 0, duration: 1.15, ease: 'power2.out' }, start - 1.15)
      }
      if (k < COUNT - 1) {
        tl.to(panel, { autoAlpha: 0, y: -30, duration: 1.8, ease: 'power2.in' }, start + SEG * 0.66)
        tl.set(panel, { y: 0 }, start + SEG * 0.66 + 1.8)
      }
    })

    return tl
  })

  useEffect(() => {
    const unregister = registerChapterProgress(4, (u) => {
      const next = Math.min(COUNT - 1, Math.max(0, Math.floor(Math.min(0.9999, u) * COUNT + 0.28)))
      setCurrent((prev) => (prev === next ? prev : next))
    })
    return unregister
  }, [])

  // N'anime l'aperçu Oracle que lorsqu'il est réellement à l'écran
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (active && current === 0) {
      const p = v.play()
      if (p) p.catch(() => undefined)
    } else {
      v.pause()
    }
  }, [active, current])

  const goTo = useCallback((i: number) => {
    scrollToChapter(4, (i + 0.32) / COUNT)
  }, [])

  return (
    <section
      ref={sectionRef}
      id={meta.id}
      className="ch-section"
      data-active={active ? 'true' : 'false'}
      aria-labelledby="lab-title-0"
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <div className="ch-stage">
        <div className="ch-scrim ch-scrim--centered" aria-hidden="true" />
        <span className="ch-ghost" aria-hidden="true">
          05
        </span>
        <div
          className={`ch-overlay ch-overlay--with-index${
            labExhibits[current]?.side === 'left' ? ' ch-overlay--index-left' : ''
          }`}
        >
          {labExhibits.map((ex, i) => (
            <div
              key={ex.id}
              className={`beat lab-panel glass beat--interactive ${ex.side === 'right' ? 'lab-panel--left' : 'lab-panel--right'}`}
              style={
                {
                  '--accent': ex.accent,
                  '--accent-2': ex.accent2,
                  '--status': STATUS_COLORS[ex.status] ?? ex.accent,
                } as React.CSSProperties
              }
            >
              <div className="lab-head">
                <p className="eyebrow">
                  Expérience {ex.index} / {String(COUNT).padStart(2, '0')} — {ex.codename}
                </p>
                <span className="status-badge">{ex.statusLabel}</span>
              </div>
              <h2 id={i === 0 ? 'lab-title-0' : undefined} className="lab-title">
                {ex.title}
              </h2>
              <p className="lab-desc">{ex.description}</p>
              <div className="chips">
                {ex.technologies.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
              <div className="lab-foot">
                {ex.previewVideo ? (
                  <div className="lab-video">
                    <video ref={videoRef} src={ex.previewVideo} muted loop playsInline preload="metadata" aria-label={`Aperçu vidéo — ${ex.title}`} />
                    <div className="lab-video-meta">
                      <span className="mono-meta">Aperçu temps réel</span>
                      <span className="mono-meta">Oracle d’Asgard · 3D</span>
                    </div>
                  </div>
                ) : (
                  <span className="lab-note">Prototype de laboratoire</span>
                )}
                {ex.link ? (
                  <a className="lab-link" href={ex.link} target="_blank" rel="noopener noreferrer">
                    {ex.linkLabel ?? 'Découvrir'} <ArrowUpRight />
                  </a>
                ) : (
                  <span className="lab-note">Recherche & prototypage</span>
                )}
              </div>
            </div>
          ))}

          <nav className="ch-index lab-index" aria-label="Expériences du laboratoire — accès direct">
            {labExhibits.map((ex, i) => (
              <button
                key={ex.id}
                type="button"
                className="ch-index-btn"
                style={{ '--accent': ex.accent } as React.CSSProperties}
                aria-current={i === current ? 'true' : undefined}
                aria-label={`Expérience ${ex.index} — ${ex.title}`}
                onClick={() => goTo(i)}
              >
                {ex.index}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
