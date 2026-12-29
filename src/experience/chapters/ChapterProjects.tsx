'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from '../icons'
import { chapters, projectExhibits } from '../content'
import { useChapterTimeline } from '../useChapterTimeline'
import { gsap } from '../gsap'
import { registerChapterProgress } from '../timelineBus'
import { scrollToChapter } from '../scroll'

const meta = chapters[3]
const COUNT = projectExhibits.length
const SEG = 100 / COUNT

export default function ChapterProjects({ active }: { active: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState(0)

  useChapterTimeline(3, sectionRef, (q) => {
    const panels = q('.pr-panel')
    const tl = gsap.timeline()
    tl.to({}, { duration: 100 }, 0)

    panels.forEach((panel, k) => {
      const start = k * SEG
      const plate = panel.querySelector('.pr-plate')
      if (k === 0) {
        gsap.set(panel, { autoAlpha: 1, y: 0 })
      } else {
        gsap.set(panel, { autoAlpha: 0, y: 46 })
        tl.to(panel, { autoAlpha: 1, y: 0, duration: 1.15, ease: 'power2.out' }, start - 1.15)
      }
      if (plate) {
        tl.fromTo(
          plate,
          { autoAlpha: 0, rotate: -4, scale: 0.92 },
          { autoAlpha: 1, rotate: 1.2, scale: 1, duration: 1.4, ease: 'power2.out' },
          k === 0 ? 0 : start - 0.5,
        )
      }
      // La caméra quitte l'alcôve : le panneau s'efface pour laisser voir le voyage
      if (k < COUNT - 1) {
        tl.to(panel, { autoAlpha: 0, y: -30, duration: 1.8, ease: 'power2.in' }, start + SEG * 0.665)
        tl.set(panel, { y: 0 }, start + SEG * 0.665 + 1.8)
      }
    })

    return tl
  })

  useEffect(() => {
    const unregister = registerChapterProgress(3, (u) => {
      const next = Math.min(COUNT - 1, Math.max(0, Math.floor(Math.min(0.9999, u) * COUNT + 0.3)))
      setCurrent((prev) => (prev === next ? prev : next))
    })
    return unregister
  }, [])

  const goTo = useCallback((i: number) => {
    scrollToChapter(3, (i + 0.34) / COUNT)
  }, [])

  return (
    <section
      ref={sectionRef}
      id={meta.id}
      className="ch-section"
      data-active={active ? 'true' : 'false'}
      aria-labelledby="pr-title-0"
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <div className="ch-stage">
        <div className="ch-scrim" aria-hidden="true" />
        <span className="ch-ghost" aria-hidden="true">
          04
        </span>
        <div className="ch-overlay ch-overlay--with-index">
          {projectExhibits.map((p, i) => (
            <div
              key={p.slug}
              className="beat pr-panel glass beat--interactive"
              style={{ '--accent': p.accent, '--accent-2': p.accent2 } as React.CSSProperties}
            >
              <div className="pr-head">
                <div className="pr-head-text">
                  <p className="eyebrow">
                    Projet {p.index} / {String(COUNT).padStart(2, '0')} — {p.codename}
                  </p>
                  <h2 id={i === 0 ? 'pr-title-0' : undefined} className="pr-title">
                    {p.title}
                  </h2>
                  <p className="pr-tagline">{p.tagline}</p>
                </div>
                <figure className={`pr-plate${p.image ? '' : ' pr-plate--empty'}`}>
                  {p.image ? (
                    <img src={p.image} alt={`Aperçu du projet ${p.title}`} width={1200} height={400} loading="lazy" decoding="async" />
                  ) : p.logo ? (
                    <img src={p.logo} alt={`Logo du projet ${p.title}`} width={512} height={512} loading="lazy" decoding="async" />
                  ) : null}
                </figure>
              </div>
              <p className="pr-desc">{p.description}</p>
              <p className="pr-result">
                <span>Résultat</span>
                {p.result}
              </p>
              <div className="chips">
                {p.techs.slice(0, 6).map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
                {p.techs.length > 6 && <span className="chip chip--more">+{p.techs.length - 6}</span>}
              </div>
              <div className="pr-foot">
                <div className="pr-foot-meta">
                  <span className="mono-meta">{p.period}</span>
                  <span className="mono-meta">
                    {p.role} · {p.society}
                  </span>
                </div>
                <Link href={p.path} className="pr-cta">
                  Étude de cas <ArrowUpRight />
                </Link>
              </div>
            </div>
          ))}

          <nav className="ch-index pr-index" aria-label="Projets — accès direct">
            {projectExhibits.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                className="ch-index-btn"
                style={{ '--accent': p.accent } as React.CSSProperties}
                aria-current={i === current ? 'true' : undefined}
                aria-label={`Projet ${p.index} — ${p.title}`}
                onClick={() => goTo(i)}
              >
                {p.index}
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  )
}
