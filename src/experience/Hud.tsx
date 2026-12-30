'use client'

import type { RefObject } from 'react'
import Link from 'next/link'
import { chapters, identity } from './content'
import { ClockIcon, EmailIcon, SoundIcon } from './icons'

interface HudProps {
  chapter: number
  onNavigate: (index: number, u?: number) => void
  soundOn: boolean
  onToggleSound: () => void
  pctRef: RefObject<HTMLSpanElement | null>
}

export default function Hud({ chapter, onNavigate, soundOn, onToggleSound, pctRef }: HudProps) {
  const meta = chapters[Math.min(chapters.length - 1, Math.max(0, chapter))]

  return (
    <>
      <header className="hud-top">
        <div className="hud-actions">
          <a
            className="hud-pill hud-pill--icon"
            href={`mailto:${identity.email}`}
            aria-label={`Envoyer un email à ${identity.email}`}
            title={identity.email}
          >
            <EmailIcon />
          </a>
          <Link
            className="hud-pill hud-pill--icon"
            href="/clock"
            aria-label="Ouvrir l'horloge"
            title="Horloge"
          >
            <ClockIcon />
          </Link>
          <button
            type="button"
            className="hud-pill hud-pill--icon"
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Couper la nappe sonore générative' : 'Activer la nappe sonore générative'}
            title="Nappe sonore générative (Web Audio)"
            onClick={onToggleSound}
          >
            <SoundIcon on={soundOn} />
          </button>
        </div>
      </header>

      <nav className="hud-rail" aria-label="Chapitres du voyage">
        {chapters.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className="rail-item"
            aria-current={i === chapter ? 'true' : undefined}
            aria-label={`Chapitre ${c.index} — ${c.title} : ${c.subtitle}`}
            onClick={() => onNavigate(i, 0)}
          >
            <span className="rail-dot" aria-hidden="true" />
            <span className="rail-label">
              {c.index} · {c.title}
            </span>
          </button>
        ))}
      </nav>

      <div className="hud-bottom" aria-hidden="true">
        <div className="hud-progress">
          <span className="hud-progress-fill" />
        </div>
        <div className="hud-bottom-row">
          <span className="hud-bottom-left">Signal · Voyage 001 — Paris</span>
          <span className="hud-bottom-current">
            <strong>{meta.index}</strong> / 06 · {meta.title} — {meta.subtitle}
          </span>
          <span ref={pctRef}>0%</span>
        </div>
      </div>
    </>
  )
}
