import type { CaseStudy, CaseStudyImage } from '@/types/case-study'
import Link from 'next/link'
import { ArrowUpRight, Sigil } from '../experience/icons'

const ACCENTS = ['#46e6ff', '#8a6cff', '#ff4fa3', '#ffc857', '#3ee6c4', '#ff7a59']

function Figure({ image, fallbackAlt, accent }: { image?: CaseStudyImage; fallbackAlt: string; accent: string }) {
  if (!image) return null
  if (!image.src) {
    return (
      <figure
        className="cs-figure cs-figure--empty"
        style={{ '--cs-accent': accent } as React.CSSProperties}
        aria-label={`${fallbackAlt} — visuel à venir`}
      />
    )
  }
  return (
    <figure className="cs-figure" style={{ '--cs-accent': accent } as React.CSSProperties}>
      <img src={image.src} alt={image.alt ?? fallbackAlt} loading="lazy" decoding="async" />
    </figure>
  )
}

export default function CaseStudyLayout({ study }: { study: CaseStudy }) {
  const hero = study.hero
  const next = study.next

  return (
    <div className="cs">
      <header className="cs-top">
        <Link className="cs-brand" href="/" aria-label="SIGNAL — retour au portfolio">
          <Sigil />
          <span>Signal</span>
          <small>Étude de cas</small>
        </Link>
        <Link className="cs-back" href="/">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M19 12H5m0 0 6-6m-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Retour au voyage
        </Link>
      </header>

      <main>
        <section className={`cs-hero${hero.image ? '' : ' cs-hero--no-image'}`}>
          {hero.image ? (
            <div
              className="cs-hero-bg"
              role="img"
              aria-label={`${hero.title} — ${hero.context ?? 'étude de cas'}`}
              style={{ backgroundImage: `url(${hero.image})` }}
            />
          ) : hero.logo ? (
            <div className="cs-hero-emblem" aria-hidden="true">
              <img src={hero.logo} alt="" />
            </div>
          ) : null}
          <div className="cs-hero-inner">
            <p className="cs-eyebrow">{hero.context ? `${hero.context} // Étude de cas` : 'Étude de cas'}</p>
            <h1 className="cs-title">{hero.title}</h1>
            <p className="cs-tagline">{hero.tagline}</p>
            <dl className="cs-meta">
              <div>
                <dt>Rôle</dt>
                <dd>{hero.role}</dd>
              </div>
              <div>
                <dt>Entreprise</dt>
                <dd>{hero.company}</dd>
              </div>
              <div>
                <dt>Période</dt>
                <dd>{hero.period}</dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="cs-body">
          <Section index="01" accent={ACCENTS[0]} title={study.overview.title} image={study.overview.image} fallbackAlt={`${hero.title} — ${study.overview.title}`}>
            {study.overview.content}
          </Section>
          <Section index="02" accent={ACCENTS[1]} title={study.challenge.title} image={study.challenge.image} fallbackAlt={`${hero.title} — ${study.challenge.title}`}>
            {study.challenge.content}
          </Section>
          <Section index="03" accent={ACCENTS[2]} title={study.solution.title} image={study.solution.image} fallbackAlt={`${hero.title} — ${study.solution.title}`}>
            {study.solution.content}
          </Section>

          <section className="cs-section" style={{ '--cs-accent': ACCENTS[3] } as React.CSSProperties}>
            <div className="cs-section-head">
              <span className="cs-section-index">04</span>
              <h2 className="cs-section-title">Architecture</h2>
            </div>
            <div className="cs-architecture">
              <div className="cs-prose">
                <p>{study.architecture.description}</p>
              </div>
              <div>
                <h3 className="cs-stack-title">Stack technique</h3>
                <div className="cs-techs">
                  {study.architecture.techs.map((tech) => (
                    <span key={tech} className="cs-tech">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Figure image={study.architecture.image} fallbackAlt={`${hero.title} — architecture`} accent={ACCENTS[3]} />
          </section>

          <section className="cs-section">
            <div className="cs-section-head">
              <span className="cs-section-index">05</span>
              <h2 className="cs-section-title">Points clés</h2>
            </div>
            <div className="cs-highlights">
              {study.highlights.map((h, i) => (
                <article
                  key={i}
                  className="cs-card"
                  style={{ '--card-accent': ACCENTS[i % ACCENTS.length] } as React.CSSProperties}
                >
                  <span className="cs-card-icon" aria-hidden="true">
                    {h.emoji}
                  </span>
                  <h3>{h.title}</h3>
                  <p>{h.description}</p>
                </article>
              ))}
            </div>
          </section>

          <Section index="06" accent={ACCENTS[4]} title={study.lessons.title} image={study.lessons.image} fallbackAlt={`${hero.title} — ${study.lessons.title}`}>
            {study.lessons.content}
          </Section>
        </div>

        <div className="cs-next-wrap">
          <p className="cs-next-label">Étude de cas suivante</p>
          <Link href={`/${next.slug}`} className="cs-next">
            {next.image ? (
              <div className="cs-next-bg" style={{ backgroundImage: `url(${next.image})` }} aria-hidden="true" />
            ) : next.logo ? (
              <div className="cs-next-bg cs-next-bg--logo" style={{ backgroundImage: `url(${next.logo})` }} aria-hidden="true" />
            ) : null}
            <div>
              <h2 className="cs-next-title">{next.title}</h2>
              <span className="cs-next-cta">
                Lire l’étude de cas
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 12h16m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </Link>
        </div>
      </main>

      <footer className="cs-footer">
        <span>© 2026 Denis Declercq · SIGNAL</span>
        <Link href="/">
          Retour au portfolio <ArrowUpRight style={{ width: 12, height: 12, display: 'inline', verticalAlign: '-2px' }} />
        </Link>
      </footer>
    </div>
  )
}

function Section({
  index,
  accent,
  title,
  children,
  image,
  fallbackAlt,
}: {
  index: string
  accent: string
  title?: string
  children: React.ReactNode
  image?: CaseStudyImage
  fallbackAlt: string
}) {
  return (
    <section className="cs-section" style={{ '--cs-accent': accent } as React.CSSProperties}>
      {title && (
        <div className="cs-section-head">
          <span className="cs-section-index">{index}</span>
          <h2 className="cs-section-title">{title}</h2>
        </div>
      )}
      <div className="cs-prose">{children}</div>
      <Figure image={image} fallbackAlt={fallbackAlt} accent={accent} />
    </section>
  )
}
