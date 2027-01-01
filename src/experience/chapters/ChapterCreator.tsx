'use client'

import { useRef } from 'react'
import { chapters, creator } from '../content'
import { useChapterTimeline } from '../useChapterTimeline'
import { gsap } from '../gsap'

const meta = chapters[1]

export default function ChapterCreator({ active }: { active: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)

  useChapterTimeline(1, sectionRef, (q) => {
    const b1 = q('.cr-beat--manifeste')
    const b2 = q('.cr-postures')
    const b3 = q('.cr-beat--id')
    const traits = q('.cr-trait')
    const idChildren = q('.cr-facts > div, .cr-timeline-item')

    gsap.set(b1, { autoAlpha: 1, y: 0 })
    gsap.set(b2, { autoAlpha: 0, y: 44 })
    gsap.set(b3, { autoAlpha: 0, y: 44 })
    gsap.set(traits, { autoAlpha: 0, x: -26 })

    const tl = gsap.timeline()
    tl.to({}, { duration: 100 }, 0)

    // Beat 1 — manifeste
    tl.to(b1, { autoAlpha: 0, y: -36, duration: 8, ease: 'power2.in' }, 25)

    // Beat 2 — les trois postures s'éveillent tour à tour
    tl.to(b2, { autoAlpha: 1, y: 0, duration: 9, ease: 'power2.out' }, 32)
    tl.to(traits, { autoAlpha: 1, x: 0, duration: 8, stagger: 4.2, ease: 'power2.out' }, 35)
    tl.to(b2, { autoAlpha: 0, y: -36, duration: 8, ease: 'power2.in' }, 61)

    // Beat 3 — identité & trajectoire
    tl.to(b3, { autoAlpha: 1, y: 0, duration: 9, ease: 'power2.out' }, 68)
    tl.fromTo(
      idChildren,
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 6, stagger: 1.1, ease: 'power2.out' },
      72,
    )

    return tl
  })

  return (
    <section
      ref={sectionRef}
      id={meta.id}
      className="ch-section"
      data-active={active ? 'true' : 'false'}
      aria-labelledby="cr-title"
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <div className="ch-stage">
        <div className="ch-scrim" aria-hidden="true" />
        <span className="ch-ghost" aria-hidden="true">
          02
        </span>
        <div className="ch-overlay">
          {/* Beat 1 — Manifeste */}
          <div className="beat cr-beat--manifeste">
            <div className="cr-manifeste">
              <p className="eyebrow">Ch.02 — The Creator · Le créateur</p>
              <h2 id="cr-title" className="display-xl">
                {creator.heading}
              </h2>
              <p className="body-lead">{creator.body}</p>
            </div>
          </div>

          {/* Beat 2 — Trois postures */}
          <div className="beat cr-postures">
            <p className="eyebrow">Trois postures — Ce qui me définit</p>
            <h2 className="display-md">Explorer. Construire. Affiner.</h2>
            <div className="cr-traits">
              {creator.traits.map((t) => (
                <article key={t.id} className="cr-trait" style={{ '--trait': t.accent } as React.CSSProperties}>
                  <span className="cr-trait-index">{t.index}</span>
                  <div>
                    <h3 className="cr-trait-name">
                      {t.name} <em>{t.verb}</em>
                    </h3>
                    <p className="cr-trait-text">{t.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Beat 3 — Identité & trajectoire */}
          <div className="beat cr-beat--id">
            <div className="glass cr-id">
              <div className="cr-id-head">
                <div>
                  <p className="eyebrow">Identité // Trajectoire</p>
                  <h2 className="display-md">Denis Declercq — 2001 → 2026</h2>
                </div>
                <p className="mono-meta">Dossier 02 / 06</p>
              </div>
              <div className="cr-id-grid">
                <figure className="cr-portrait">
                  <img src="/images/portrait-holo.webp" alt="Portrait de Denis Declercq" width={1199} height={1312} loading="lazy" />
                  <figcaption>Paris · France</figcaption>
                </figure>
                <div className="cr-id-main">
                  <dl className="cr-facts">
                    {creator.facts.map((f) => (
                      <div key={f.k}>
                        <dt>{f.k}</dt>
                        <dd>{f.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="cr-timeline">
                    <p className="mono-meta cr-timeline-title">Trajectoire professionnelle</p>
                    <ol className="cr-timeline-list">
                      {creator.timeline.map((item) => (
                        <li key={item.year} className="cr-timeline-item">
                          <strong>{item.year}</strong>
                          <span>{item.label}</span>
                          <em>{item.note}</em>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
