'use client'

import { useRef } from 'react'
import { chapters, identity } from '../content'
import { useChapterTimeline } from '../useChapterTimeline'
import { gsap } from '../gsap'

const meta = chapters[0]

export default function ChapterAwakening({ active }: { active: boolean }) {
  const sectionRef = useRef<HTMLElement>(null)

  useChapterTimeline(0, sectionRef, (q) => {
    const hero = q('.aw-beat--hero')
    const heroInner = q('.aw-beat--hero .aw-inner')
    const heroChildren = q('.aw-beat--hero .aw-hero-foot, .aw-beat--hero .eyebrow')
    const nameLines = q('.hero-name span')
    const man = q('.aw-beat--manifeste')
    const statItems = q('.aw-stats > div')

    // État initial : le héro s'installe à l'ouverture du rideau
    gsap.set(hero, { autoAlpha: 1 })
    gsap.set(nameLines, { yPercent: 115, autoAlpha: 0 })
    gsap.set(heroChildren, { autoAlpha: 0, y: 18 })
    gsap.set(heroInner, { y: 0, autoAlpha: 1 })
    gsap.set(man, { autoAlpha: 0, y: 46 })
    gsap.set(statItems, { autoAlpha: 0, y: 16 })

    // Entrée cinématique (hors scroll)
    const intro = gsap.timeline({ delay: 0.35 })
    intro
      .to(nameLines, { yPercent: 0, autoAlpha: 1, duration: 1.5, stagger: 0.14, ease: 'expo.out' })
      .to(heroChildren, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out' }, '-=0.95')

    // Timeline pilotée par le scroll (0 → 100 = chapitre entier)
    const tl = gsap.timeline()
    tl.to({}, { duration: 100 }, 0)

    // Le héro s'efface pendant la traversée vers le noyau
    tl.to(heroInner, { autoAlpha: 0, y: -46, duration: 12, ease: 'power2.in' }, 30)

    // Le manifeste et les chiffres se révèlent quand les monolithes s'élèvent
    tl.to(man, { autoAlpha: 1, y: 0, duration: 12, ease: 'power2.out' }, 43)
    tl.to(statItems, { autoAlpha: 1, y: 0, duration: 9, stagger: 2.4, ease: 'power2.out' }, 50)

    // Juste avant la plongée finale dans le portail
    tl.to(man, { autoAlpha: 0, y: -34, duration: 9, ease: 'power2.in' }, 85)
    tl.to(statItems, { autoAlpha: 0, duration: 1 }, 85)

    return tl
  })

  return (
    <section
      ref={sectionRef}
      id={meta.id}
      className="ch-section"
      data-active={active ? 'true' : 'false'}
      aria-labelledby="aw-title"
      aria-hidden={active ? undefined : true}
      inert={!active}
    >
      <div className="ch-stage">
        <div className="ch-scrim" aria-hidden="true" />
        <span className="ch-ghost" aria-hidden="true">
          01
        </span>
        <div className="ch-overlay">
          {/* Beat 1 — Héro identité */}
          <div className="beat aw-beat--hero">
            <div className="aw-inner">
              <p className="eyebrow">{identity.eyebrow}</p>
              <h1 id="aw-title" className="hero-name">
                <span>{identity.firstName}</span>
                <span className="hero-name-line2">{identity.lastName}</span>
              </h1>
              <div className="aw-hero-foot">
                <p className="aw-role">
                  <strong>{identity.role}</strong>
                  <span>24 ans à construire des systèmes. Un voyage pour les traverser.</span>
                </p>
                <p className="scroll-cue" aria-hidden="true">
                  <span className="scroll-cue-line" />
                  Défiler pour amorcer le réveil
                </p>
              </div>
            </div>
          </div>

          {/* Beat 2 — Manifeste & chiffres */}
          <div className="beat aw-beat--manifeste">
            <div className="glass aw-manifeste">
              <p className="eyebrow">Manifeste // 01 — Le réveil</p>
              <blockquote className="aw-manifeste-quote">
                « La technologie prend toute sa valeur quand elle rend <em>le complexe simple.</em> »
              </blockquote>
              <p className="aw-manifeste-lead">{identity.lead}</p>
              <dl className="aw-stats">
                {identity.stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.value}</dt>
                    <dd>{s.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
