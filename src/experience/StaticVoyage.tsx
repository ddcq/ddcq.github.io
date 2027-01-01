import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Sigil } from './icons'
import { beyond, creator, identity, labExhibits, projectExhibits, systemClusters } from './content'

const STATUS_COLORS: Record<string, string> = {
  released: '#3ee6c4',
  prototype: '#ffc857',
  research: '#b388ff',
}

/**
 * Version éditoriale complète du portfolio (sans WebGL, sans JS requis).
 * Rendu côté serveur : sert de secours pour prefers-reduced-motion, absence de
 * WebGL2, économie de données, no-JS, et de contenu SEO principal.
 */
export default function StaticVoyage() {
  return (
    <div className="sv">
      <header className="sv-header">
        <div className="sv-header-inner">
          <a className="hud-brand" href="#awakening" aria-label="SIGNAL — retour au début">
            <Sigil className="hud-brand-sigil" />
            <span className="hud-brand-word">Signal</span>
            <span className="hud-brand-divider" aria-hidden="true" />
            <span className="hud-brand-sub">Denis Declercq</span>
          </a>
          <nav className="sv-nav" aria-label="Navigation principale">
            <a href="#creator">Créateur</a>
            <a href="#systems">Systèmes</a>
            <a href="#projects">Projets</a>
            <a href="#laboratory">Laboratoire</a>
            <a className="sv-nav-cta" href="#beyond">
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="sv-main">
        {/* ── 01 · The Awakening ─────────────────────────────── */}
        <section className="sv-hero" id="awakening" aria-labelledby="sv-title">
          <div className="sv-orbit" aria-hidden="true">
            <i />
            <i />
            <i />
            <b />
          </div>
          <div className="sv-container">
            <p className="eyebrow">{identity.eyebrow}</p>
            <h1 id="sv-title" className="sv-title">
              <span>{identity.firstName}</span>
              <span className="grad-text">{identity.lastName}</span>
            </h1>
            <p className="sv-role">
              <strong>{identity.role}</strong> — 24 ans à construire des systèmes. Un voyage pour les traverser.
            </p>
            <p className="body-lead">{identity.lead}</p>
            <div className="sv-cta-row">
              <a className="btn-signal" href="#projects">
                Explorer les projets <ArrowDown />
              </a>
              <a className="btn-ghost" href={beyond.ctaMailto}>
                Transmettre un signal <ArrowUpRight />
              </a>
            </div>
            <dl className="sv-stats">
              {identity.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.value}</dt>
                  <dd>{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── 02 · The Creator ───────────────────────────────── */}
        <section className="sv-section" id="creator" aria-labelledby="sv-creator-title">
          <div className="sv-container">
            <header className="sv-sec-head">
              <span className="sv-sec-num" aria-hidden="true">
                02
              </span>
              <p className="eyebrow">Ch.02 — The Creator · Le créateur</p>
              <h2 id="sv-creator-title" className="display-xl">
                {creator.heading}
              </h2>
              <p className="body-lead">{creator.body}</p>
            </header>

            <div className="sv-about-grid">
              <figure className="sv-portrait">
                <img src="/images/portrait-holo.webp" alt="Portrait de Denis Declercq" width={1199} height={1312} loading="lazy" />
                <figcaption>
                  <span>Denis Declercq</span>
                  <span>Paris · France</span>
                </figcaption>
              </figure>
              <div className="sv-about-main">
                <dl className="sv-facts">
                  {creator.facts.map((f) => (
                    <div key={f.k}>
                      <dt>{f.k}</dt>
                      <dd>{f.v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="sv-traits">
                  {creator.traits.map((t) => (
                    <article key={t.id} className="sv-card sv-trait" style={{ '--accent': t.accent } as React.CSSProperties}>
                      <span className="mono-meta">
                        {t.index} — {t.verb}
                      </span>
                      <h3>{t.name}</h3>
                      <p>{t.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            <div className="sv-timeline">
              <p className="mono-meta">Trajectoire professionnelle · 2001 → 2026</p>
              <ol className="sv-timeline-list">
                {creator.timeline.map((item) => (
                  <li key={item.year}>
                    <strong>{item.year}</strong>
                    <span>{item.label}</span>
                    <em>{item.note}</em>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ── 03 · The Systems ───────────────────────────────── */}
        <section className="sv-section" id="systems" aria-labelledby="sv-systems-title">
          <div className="sv-container">
            <header className="sv-sec-head">
              <span className="sv-sec-num" aria-hidden="true">
                03
              </span>
              <p className="eyebrow">Ch.03 — The Systems · Les systèmes</p>
              <h2 id="sv-systems-title" className="display-xl">
                Une constellation de savoir-faire.
              </h2>
              <p className="body-lead">
                Du pixel à la donnée, de l’architecture au déploiement : cinq territoires techniques qui se répondent et
                se renforcent.
              </p>
            </header>
            <div className="sv-grid sv-grid--clusters">
              {systemClusters.map((c) => (
                <article key={c.id} className="sv-card sv-cluster" style={{ '--accent': c.accent } as React.CSSProperties}>
                  <p className="mono-meta sv-cluster-code">
                    {c.index} — {c.code}
                  </p>
                  <h3 className="sv-card-title">{c.name}</h3>
                  <p className="sv-card-tag">{c.tagline}</p>
                  <p className="sv-card-text">{c.description}</p>
                  <div className="chips">
                    {c.techs.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── 04 · The Projects ──────────────────────────────── */}
        <section className="sv-section" id="projects" aria-labelledby="sv-projects-title">
          <div className="sv-container">
            <header className="sv-sec-head">
              <span className="sv-sec-num" aria-hidden="true">
                04
              </span>
              <p className="eyebrow">Ch.04 — The Projects · L’archive</p>
              <h2 id="sv-projects-title" className="display-xl">
                Huit projets, huit systèmes livrés.
              </h2>
              <p className="body-lead">
                De 2001 à aujourd’hui : des projets menés en solo ou en équipe, du logiciel de gestion de stocks aux
                plateformes événementielles et financières.
              </p>
            </header>
            <div className="sv-projects">
              {projectExhibits.map((p) => (
                <article key={p.slug} className="sv-card sv-project" style={{ '--accent': p.accent } as React.CSSProperties}>
                  <div className={`sv-project-media${p.image ? '' : ' sv-project-media--empty'}`}>
                    {p.image ? (
                      <img src={p.image} alt={`Aperçu du projet ${p.title}`} width={1200} height={400} loading="lazy" decoding="async" />
                    ) : p.logo ? (
                      <img className="sv-project-logo" src={p.logo} alt={`Logo du projet ${p.title}`} width={512} height={512} loading="lazy" decoding="async" />
                    ) : null}
                    <span className="mono-meta">
                      {p.index} · {p.period}
                    </span>
                  </div>
                  <div className="sv-project-body">
                    <p className="sv-project-code">
                      {p.codename} — {p.society}
                    </p>
                    <h3 className="sv-project-title">{p.title}</h3>
                    <p className="sv-card-tag">{p.tagline}</p>
                    <p className="sv-card-text">{p.description}</p>
                    <p className="sv-result">
                      <span>Résultat</span>
                      {p.result}
                    </p>
                    <div className="chips">
                      {p.techs.map((t) => (
                        <span key={t} className="chip">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="sv-project-foot">
                      <span className="mono-meta">{p.role}</span>
                      <Link className="lab-link" href={p.path}>
                        Étude de cas <ArrowUpRight />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── 05 · The Laboratory ────────────────────────────── */}
        <section className="sv-section" id="laboratory" aria-labelledby="sv-lab-title">
          <div className="sv-container">
            <header className="sv-sec-head">
              <span className="sv-sec-num" aria-hidden="true">
                05
              </span>
              <p className="eyebrow">Ch.05 — The Laboratory · Le laboratoire</p>
              <h2 id="sv-lab-title" className="display-xl">
                Le terrain de jeu.
              </h2>
              <p className="body-lead">
                Prototypes, IA locale, objets embarqués, 3D temps réel : des explorations personnelles qui nourrissent
                la pratique professionnelle.
              </p>
            </header>
            <div className="sv-grid sv-grid--labs">
              {labExhibits.map((ex) => (
                <article
                  key={ex.id}
                  className="sv-card sv-lab"
                  style={
                    {
                      '--accent': ex.accent,
                      '--status': STATUS_COLORS[ex.status] ?? ex.accent,
                    } as React.CSSProperties
                  }
                >
                  <div className="sv-lab-head">
                    <span className="mono-meta">
                      {ex.index} — {ex.codename}
                    </span>
                    <span className="status-badge">{ex.statusLabel}</span>
                  </div>
                  <h3 className="sv-card-title">{ex.title}</h3>
                  <p className="sv-card-text">{ex.description}</p>
                  {ex.previewVideo && (
                    <video
                      className="sv-lab-video"
                      src={ex.previewVideo}
                      muted
                      loop
                      playsInline
                      controls
                      preload="metadata"
                      aria-label={`Aperçu vidéo — ${ex.title}`}
                    />
                  )}
                  <div className="chips">
                    {ex.technologies.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                  {ex.link && (
                    <a className="lab-link" href={ex.link} target="_blank" rel="noopener noreferrer">
                      {ex.linkLabel ?? 'Découvrir'} <ArrowUpRight />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── 06 · Beyond ────────────────────────────────────── */}
        <section className="sv-section sv-beyond" id="beyond" aria-labelledby="sv-beyond-title">
          <div className="sv-container">
            <header className="sv-sec-head sv-sec-head--center">
              <span className="sv-sec-num" aria-hidden="true">
                06
              </span>
              <p className="eyebrow eyebrow--plain">Ch.06 — Beyond · L’horizon</p>
              <h2 id="sv-beyond-title" className="display-xl">
                L’exploration ne s’arrête <span className="grad-text">jamais.</span>
              </h2>
              <p className="body-lead sv-center">{beyond.body}</p>
              <div className="sv-cta-row sv-cta-row--center">
                <a className="btn-signal" href={beyond.ctaMailto}>
                  {beyond.cta} <ArrowUpRight />
                </a>
                <a className="btn-ghost" href={`mailto:${identity.email}`}>
                  {identity.email}
                </a>
              </div>
            </header>
            <div className="sv-beyond-grid">
              <div className="sv-card">
                <p className="mono-meta">Liens</p>
                <ul className="sv-link-list">
                  {beyond.links.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.label} <ArrowUpRight />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sv-card">
                <p className="mono-meta">Études de cas</p>
                <ol className="sv-link-list sv-link-list--2col">
                  {beyond.caseStudies.map((c, i) => (
                    <li key={c.slug}>
                      <Link href={`/${c.slug}`}>
                        <i>{String(i + 1).padStart(2, '0')}</i>
                        {c.label} <ArrowUpRight />
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="sv-footer">
        <div className="sv-container sv-footer-inner">
          <span>© 2026 Denis Declercq · SIGNAL</span>
          <span className="sv-footer-mid">Conçu et développé avec React, Three.js & GSAP</span>
          <a href="#awakening">Retour en haut ↑</a>
        </div>
      </footer>
    </div>
  )
}
