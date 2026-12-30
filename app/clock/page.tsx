'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Sigil } from '../../src/experience/icons'

// Colonne de chiffres : les 10 chiffres sont toujours visibles, le chiffre
// actif est ramené sur la ligne centrale par translation verticale.
const LADDER_ROWS = 10
const LADDER_ACTIVE_ROW = 4
const LADDER_COPIES = 12
const LADDER_TRACK_LENGTH = LADDER_COPIES * 10
const LADDER_MAX_START = LADDER_TRACK_LENGTH - LADDER_ROWS
const OPACITY_GRADIENT = [1, 0.6, 0.4, 0.2, 0.1]

function ladderOpacity(distance: number) {
  return OPACITY_GRADIENT[distance] ?? 0.05
}

const DATE_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const TIME_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const pad = (value: number) => String(value).padStart(2, '0')

function formatOffset(date: Date) {
  const minutes = -date.getTimezoneOffset()
  const sign = minutes >= 0 ? '+' : '−'
  const absolute = Math.abs(minutes)
  return `UTC${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`
}

function DigitLadder({ digit }: { digit: number }) {
  const initialStart = (digit + 6) % 10
  const [state, setState] = useState({ start: initialStart, snap: false })
  const prevDigit = useRef(digit)
  const prevStart = useRef(initialStart)

  useLayoutEffect(() => {
    if (prevDigit.current === digit) return
    prevDigit.current = digit

    const prev = prevStart.current
    const base = (digit + 6) % 10
    const raw = base + Math.round((prev - base) / 10) * 10
    let next = raw
    if (next < 0) next += 10
    if (next > LADDER_MAX_START) next -= 10

    prevStart.current = next
    setState({ start: next, snap: next !== raw })
  }, [digit])

  // Après un recalage invisible sur la piste cyclique, on réactive la transition.
  useEffect(() => {
    if (!state.snap) return
    const frame = requestAnimationFrame(() => {
      setState((current) => (current.snap ? { ...current, snap: false } : current))
    })
    return () => cancelAnimationFrame(frame)
  }, [state.snap])

  return (
    <span className="clock-ladder" aria-hidden="true">
      <span
        className="clock-ladder-track"
        style={{
          transform: `translateY(-${state.start}em)`,
          transition: state.snap ? 'none' : undefined,
        }}
      >
        {Array.from({ length: LADDER_TRACK_LENGTH }, (_, index) => {
          const row = index - state.start
          const distance = Math.abs(row - LADDER_ACTIVE_ROW)
          return (
            <span
              key={index}
              className="clock-ladder-digit"
              style={{ opacity: ladderOpacity(distance) }}
            >
              {index % 10}
            </span>
          )
        })}
      </span>
    </span>
  )
}

function DigitPair({ value }: { value: string }) {
  return (
    <span className="clock-group">
      <DigitLadder digit={Number(value[0])} />
      <DigitLadder digit={Number(value[1])} />
    </span>
  )
}

function ClockDial({ date }: { date: Date | null }) {
  const hours = date ? date.getHours() : 0
  const minutes = date ? date.getMinutes() : 0
  const seconds = date ? date.getSeconds() : 0

  const circleLength = (radius: number) => 2 * Math.PI * radius
  const dash = (radius: number, ratio: number) => {
    const length = circleLength(radius)
    return `${Math.max(0.0001, length * ratio)} ${length}`
  }

  const ticks = Array.from({ length: 60 }, (_, index) => {
    const angle = ((index * 6 - 90) * Math.PI) / 180
    const major = index % 5 === 0
    const inner = major ? 264 : 272
    const outer = 284
    return (
      <line
        key={index}
        x1={300 + Math.cos(angle) * inner}
        y1={300 + Math.sin(angle) * inner}
        x2={300 + Math.cos(angle) * outer}
        y2={300 + Math.sin(angle) * outer}
        stroke={major ? 'rgba(196, 228, 255, 0.5)' : 'rgba(158, 194, 255, 0.22)'}
        strokeWidth={major ? 1.5 : 1}
      />
    )
  })

  return (
    <svg className="clock-dial" viewBox="0 0 600 600" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="clock-arc-seconds" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#46e6ff" />
          <stop offset="100%" stopColor="#8a6cff" />
        </linearGradient>
        <linearGradient id="clock-arc-minutes" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8a6cff" />
          <stop offset="100%" stopColor="#ff4fa3" />
        </linearGradient>
        <filter id="clock-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx="300" cy="300" r="288" stroke="rgba(158, 194, 255, 0.1)" />
      <circle cx="300" cy="300" r="258" stroke="rgba(158, 194, 255, 0.08)" />
      <g>{ticks}</g>

      <g className="clock-dial-rotor">
        <circle
          cx="300"
          cy="300"
          r="172"
          stroke="rgba(158, 194, 255, 0.16)"
          strokeDasharray="2 11"
        />
      </g>

      <circle
        cx="300"
        cy="300"
        r="246"
        stroke="url(#clock-arc-seconds)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={dash(246, (seconds + 0.001) / 60)}
        transform="rotate(-90 300 300)"
        filter="url(#clock-glow)"
      />
      <circle
        cx="300"
        cy="300"
        r="224"
        stroke="url(#clock-arc-minutes)"
        strokeOpacity="0.78"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray={dash(224, (minutes + seconds / 60 + 0.001) / 60)}
        transform="rotate(-90 300 300)"
      />
      <circle
        cx="300"
        cy="300"
        r="202"
        stroke="#ff4fa3"
        strokeOpacity="0.42"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray={dash(202, (hours + minutes / 60 + 0.001) / 24)}
        transform="rotate(-90 300 300)"
      />
    </svg>
  )
}

export default function Clock() {
  const [date, setDate] = useState<Date | null>(null)

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined

    const tick = () => setDate(new Date())
    tick()

    // Aligne le rafraîchissement sur le début de chaque seconde.
    const timeout = setTimeout(() => {
      tick()
      interval = setInterval(tick, 1000)
    }, 1000 - (Date.now() % 1000))

    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [])

  const ready = date !== null
  const hours = pad(date ? date.getHours() : 0)
  const minutes = pad(date ? date.getMinutes() : 0)
  const seconds = pad(date ? date.getSeconds() : 0)
  const secondsRatio = date ? date.getSeconds() / 60 : 0

  const dateLabel = date ? DATE_FORMATTER.format(date) : '—'
  const timeLabel = date ? TIME_FORMATTER.format(date) : ''
  const fullLabel = date ? `${timeLabel}, ${dateLabel}` : 'Horloge en cours de chargement'
  const timeZone = date
    ? Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ')
    : 'Localisation en cours'
  const offsetLabel = date ? formatOffset(date) : ''

  return (
    <main className="clock-page">
      <div className="clock-backdrop" aria-hidden="true">
        <div className="clock-stars" />
        <div className="clock-grid" />
        <div className="clock-grain" />
      </div>

      <header className="clock-top">
        <Link href="/" className="clock-brand" aria-label="SIGNAL — retour à l'accueil">
          <Sigil className="clock-brand-sigil" />
          <span className="clock-brand-word">Signal</span>
          <span className="clock-brand-divider" aria-hidden="true" />
          <span className="clock-brand-sub">Horloge</span>
        </Link>

        <Link href="/" className="clock-back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>Retour au voyage</span>
        </Link>
      </header>

      <section className="clock-stage" aria-label="Horloge locale">
        <div className="clock-instrument" aria-hidden="true">
          <ClockDial date={date} />
        </div>

        <div className="clock-panel" data-ready={ready ? 'true' : 'false'}>
          <div className="clock-panel-head">
            <span className="clock-kicker">
              <i className="clock-live-dot" aria-hidden="true" />
              Temps local
            </span>
            <span className="clock-coords" aria-hidden="true">
              Signal · Chrono 001
            </span>
          </div>

          <time
            className="clock-readout"
            dateTime={date ? date.toISOString() : undefined}
            aria-label={fullLabel}
          >
            <span aria-hidden="true" className="clock-readout-digits">
              <DigitPair value={hours} />
              <span className="clock-colon">
                <i />
                <i />
              </span>
              <DigitPair value={minutes} />
              <span className="clock-colon">
                <i />
                <i />
              </span>
              <DigitPair value={seconds} />
            </span>
          </time>

          <div className="clock-panel-foot">
            <p className="clock-date">{dateLabel}</p>
            <div className="clock-progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${secondsRatio})` }} />
            </div>
            <p className="clock-zone">
              {timeZone}
              {offsetLabel ? ` · ${offsetLabel}` : ''}
            </p>
          </div>
        </div>
      </section>

      <footer className="clock-foot">
        <span>Signal · Voyage 001 — Paris</span>
        <span className="clock-foot-mid">Horloge locale synchronisée sur l&apos;appareil</span>
        <span>24 h · 1 s</span>
      </footer>
    </main>
  )
}
