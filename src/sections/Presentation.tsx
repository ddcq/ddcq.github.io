'use client'

import cx from '../utils/classnames'
import { useInView } from 'react-intersection-observer'
import { useEffect, useState } from 'react'
import Image from 'next/image'

const stagger = (delay: number) =>
  `transition-all duration-400 ease-out delay-[${delay}ms]`

const metrics = [
  { value: '24+', label: 'Years' },
  { value: '40+', label: 'Projects' },
  { value: '15+', label: 'Companies' },
  { value: '∞', label: 'Curiosity' },
]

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
      className="relative min-h-[95vh] flex items-center overflow-hidden"
    >
      <div className="hero-grid absolute inset-0" />
      <div className="hero-glow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-12 gap-8 lg:gap-16 items-center">

          {/* ── Left: content ── */}
          <div className="col-span-12 lg:col-span-7 space-y-8">

            {/* Title block */}
            <div className="space-y-3">
              <h1
                className={cx(
                  'text-display',
                  stagger(0),
                  show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
              >
                Denis Declercq
              </h1>
              <p
                className={cx(
                  'text-heading-3 text-base-content/70 max-w-[700px]',
                  stagger(100),
                  show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
              >
                Développeur Web fullstack sénior
              </p>
              <p
                className={cx(
                  'text-body text-base-content/50 max-w-xl',
                  stagger(150),
                  show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                )}
              >
                24 ans d&apos;expérience &middot; React, Angular, Java, Node.js
              </p>
            </div>

            {/* CTAs */}
            <div
              className={cx(
                'flex flex-wrap gap-3 sm:gap-4',
                stagger(200),
                show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              )}
            >
              <a
                href="mailto:contact.ddcq@erine.email"
                className="ds-btn-primary"
              >
                Me contacter
              </a>
              <a
                href="#portfolio"
                className="ds-btn-ghost"
              >
                Voir mes projets
              </a>
            </div>

            {/* Metrics */}
            <div
              className={cx(
                'grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 pt-2',
                stagger(300),
                show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              )}
            >
              {metrics.map((m) => (
                <div key={m.label}>
                  <div className="text-heading-1 font-bold text-accent">
                    {m.value}
                  </div>
                  <div className="text-caption text-base-content/40 mt-0.5 font-medium uppercase tracking-wider">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: portrait ── */}
          <div
            className={cx(
              'col-span-12 lg:col-span-5 flex justify-center lg:justify-end',
              stagger(100),
              show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            )}
          >
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 lg:w-80 lg:h-80">
              <div className="hero-portrait-glow" />
              <div className="hero-portrait-halo" />
              <div className="hero-portrait-grain" />
              <div className="hero-portrait-gradient" />
              <div className="relative w-full h-full rounded-full bg-base-200 overflow-hidden ring-1 ring-base-content/10">
                <Image
                  src="/images/portrait.jpg"
                  alt="Denis Declercq"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 256px, 320px"
                  priority
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
