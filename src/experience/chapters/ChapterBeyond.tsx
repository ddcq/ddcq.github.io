'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ArrowUp } from '../icons'
import { beyond, chapters, identity } from '../content'
import { useChapterTimeline } from '../useChapterTimeline'
import { gsap } from '../gsap'
import { scrollToChapter } from '../scroll'

const meta = chapters[5]

export default function ChapterBeyond({ active }: { active: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<number | null>(null)

  useChapterTimeline(5, sectionRef, (q) => {
    const b1 = q('.bd-beat--invite')
    const b2 = q('.bd-beat--index')
    const b2Children = q('.bd-case-link, .bd-foot')

    gsap.set(b1, { autoAlpha: 1, y: 0 })
    gsap.set(b2, { autoAlpha: 0, y: 44 })

    const tl = gsap.timeline()
    tl.to({}, { duration: 100 }, 0)

    tl.to(b1, { autoAlpha: 0, y: -34, duration: 9, ease: 'power2.in' }, 45)
    tl.to(b2, { autoAlpha: 1, y: 0, duration: 9, ease: 'power2.out' }, 53)
    tl.fromTo(b2Children, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 6, stagger: 1.2, ease: 'power2.out' }, 57)

    return tl
  })

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = identity.email
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        /* presse-papier indisponible */
      }
      document.body.removeChild(ta)
    }
    setCopied(true)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <section
      ref={sectionRef}
      id={meta.id}
      className="ch-section"
      data-active={active ? 'true' : 'false'}
      aria-labelledby="bd-title"
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <div className="ch-stage">
        <div className="ch-scrim" aria-hidden="true" />
        <span className="ch-ghost" aria-hidden="true">
          06
        </span>
        <div className="ch-overlay">
          {/* Beat 1 — Invitation */}
          <div className="beat bd-beat bd-beat--invite beat--interactive">
            <p className="eyebrow">Ch.06 — Beyond · L’horizon</p>
            <h2 id="bd-title" className="display-xl">
              L’exploration ne s’arrête <span className="grad-text">jamais.</span>
            </h2>
            <p className="body-lead" style={{ marginTop: '1rem' }}>
              {beyond.body}
            </p>
            <div className="bd-cta-row">
              <a className="btn-signal" href={beyond.ctaMailto}>
                {beyond.cta} <ArrowUpRight />
              </a>
              <button type="button" className="btn-ghost" onClick={copyEmail} aria-live="polite">
                {copied ? 'Email copié ✓' : identity.email}
              </button>
            </div>
            <nav className="bd-links" aria-label="Liens externes">
              {beyond.links.map((l) => (
                <a key={l.label} className="bd-link" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <ArrowUpRight />
                </a>
              ))}
            </nav>
          </div>

          {/* Beat 2 — Index des études de cas */}
          <div className="beat bd-beat bd-beat--index beat--interactive">
            <div className="glass bd-index">
              <div className="bd-index-head">
                <div>
                  <p className="eyebrow">Archives // Études de cas</p>
                  <h2 className="display-md">Explorer les projets en profondeur</h2>
                </div>
                <p className="mono-meta">{String(beyond.caseStudies.length).padStart(2, '0')} dossiers</p>
              </div>
              <ol className="bd-case-list">
                {beyond.caseStudies.map((c, i) => (
                  <li key={c.slug}>
                    <Link className="bd-case-link" href={`/${c.slug}`}>
                      <i>{String(i + 1).padStart(2, '0')}</i>
                      <span>{c.label}</span>
                      <ArrowUpRight />
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="bd-foot">
                <span className="mono-meta">© 2026 Denis Declercq · SIGNAL</span>
                <button type="button" className="bd-top-btn" onClick={() => scrollToChapter(0, 0)}>
                  Retour au départ <ArrowUp />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
