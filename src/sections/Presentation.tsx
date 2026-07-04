'use client'

import cx from '../utils/classnames'
import { useInView } from 'react-intersection-observer'
import { useEffect, useState } from 'react'

const stagger = (delay: number) =>
  `transition-all duration-400 ease-out delay-[${delay}ms]`

export default function Presentation() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (inView) setShow(true)
  }, [inView])

  return (
    <section
      id="presentation"
      ref={ref}
      className="relative min-h-[90vh] flex items-center overflow-hidden"
    >
      <div className="hero-grid absolute inset-0" />
      <div className="hero-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

        <div className="flex-1 space-y-6">

          <div
            className={cx(
              'inline-flex items-center gap-2 px-3 py-1 rounded-full text-body-sm border',
              'bg-[oklch(var(--su)/0.1)] text-[oklch(var(--su)/1)] border-[oklch(var(--su)/0.2)]',
              stagger(0),
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[oklch(var(--su)/1)] animate-pulse" />
            Disponible
          </div>

          <h1
            className={cx(
              'text-display lg:text-[4.5rem] xl:text-[5rem] font-bold leading-[1.05] tracking-[-0.04em]',
              stagger(100),
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            )}
          >
            Denis Declercq
          </h1>

          <p
            className={cx(
              'text-heading-2 text-[oklch(var(--bc)/0.65)] max-w-2xl',
              stagger(200),
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            )}
          >
            Développeur Web fullstack sénior
          </p>

          <p
            className={cx(
              'text-body text-[oklch(var(--bc)/0.45)] max-w-xl',
              stagger(200),
              show ? 'opacity-100' : 'opacity-0'
            )}
          >
            24 ans d&apos;expérience &middot; React, Angular, Java, Node.js
          </p>

          <div
            className={cx(
              'flex flex-wrap gap-4 pt-2',
              stagger(300),
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            )}
          >
            <a
              href="mailto:contact.ddcq@erine.email"
              className="ds-btn-primary px-6 py-3 text-body"
            >
              Me contacter
            </a>
            <a
              href="#portfolio"
              className="ds-btn-ghost px-6 py-3 text-body border border-[oklch(var(--bc)/0.1)]"
            >
              Voir mes projets
            </a>
          </div>

          <div
            className={cx(
              'flex flex-wrap gap-6 pt-2 text-body-sm text-[oklch(var(--bc)/0.45)]',
              stagger(400),
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            )}
          >
            <span className="flex items-center gap-1.5">🗓️ 24 ans d&apos;expérience</span>
            <span className="flex items-center gap-1.5">📍 Paris, France</span>
            <span className="flex items-center gap-1.5">✅ Disponible</span>
          </div>
        </div>

        <div
          className={cx(
            'flex-shrink-0',
            stagger(150),
            show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          )}
        >
          <div className="relative w-48 h-48 lg:w-64 lg:h-64">
            <div className="absolute -inset-3 rounded-full bg-[oklch(var(--p)/0.08)] blur-2xl" />
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[oklch(var(--p)/0.15)] to-[oklch(var(--p)/0.05)] p-[2px]">
              <div className="w-full h-full rounded-full bg-[oklch(var(--b1)/1)] flex items-center justify-center overflow-hidden">
                <span className="text-display lg:text-[4rem] font-bold text-[oklch(var(--p)/0.25)] select-none">
                  DD
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
