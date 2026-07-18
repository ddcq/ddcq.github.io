'use client'

import cx from '../utils/classnames'
import { useReveal } from '../hooks/useReveal'
import { ReactNode } from 'react'

interface WhyCardProps {
  icon: ReactNode
  title: string
  text: string
  index: number
}

const cards = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path d="M12 3v2.25M12 21v-2.25M3 12h2.25M18.75 12H21M5.636 5.636l1.591 1.591M16.773 16.773l1.591 1.591M5.636 18.364l1.591-1.591M16.773 7.227l1.591-1.591" />
        <circle cx="12" cy="12" r="0.5" fill="currentColor" stroke="none" />
      </svg>
    ),
    title: 'Explore',
    text: 'I enjoy exploring new technologies whenever they unlock new ways to interact, create or learn.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0" />
      </svg>
    ),
    title: 'Build',
    text: 'Whether it\'s an AI assistant, an embedded device, a game or a business application, I like turning ideas into reliable products.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
        <path d="M3.75 13.5l6-6 3.75 3.75 6-6" />
        <path d="M21 9.75v-6h-6" />
        <path d="M16.5 16.5A7.5 7.5 0 1 1 21 12" strokeLinecap="round" />
      </svg>
    ),
    title: 'Improve',
    text: 'Every project is an opportunity to learn something new, simplify an architecture or create a better user experience.',
  },
]

function WhyCard({ icon, title, text, index }: WhyCardProps) {
  const { ref, revealed } = useReveal()

  return (
    <div
      ref={ref}
      className={cx(
        'bg-base-200 rounded-3xl border border-base-content/10 p-8',
        'transition-all duration-400 ease-out',
        'hover:-translate-y-1 hover:bg-base-300',
        revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      )}
      style={{ transitionDelay: `${200 + index * 120}ms` }}
    >
      <div className="w-10 h-10 rounded-xl bg-base-content/10 flex items-center justify-center text-base-content/60 mb-5">
        {icon}
      </div>
      <h3 className="text-sm font-semibold tracking-wide text-base-content mb-3">{title}</h3>
      <p className="text-sm text-base-content/60 leading-relaxed">{text}</p>
    </div>
  )
}

export default function WhyIBuild() {
  const { ref: quoteRef, revealed: quoteRevealed } = useReveal()

  return (
    <section id="about" className="relative overflow-hidden py-[180px]">
      {/* Halo */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] pointer-events-none"
        aria-hidden="true"
      >
        <div className="w-full h-full rounded-full bg-primary/5 blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Header */}
        <div className="max-w-[800px] mx-auto text-center mb-28">
          <span className="ds-section-label">WHY I BUILD</span>
          <h2 className="ds-section-title mt-4">
            Building software is not my goal.<br />
            Creating meaningful experiences is.
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-[960px] mx-auto mb-28">
          {cards.map((card, i) => (
            <WhyCard key={card.title} {...card} index={i} />
          ))}
        </div>

        {/* Quote */}
        <div
          ref={quoteRef}
          className={cx(
            'max-w-[640px] mx-auto text-center transition-all duration-400 ease-out',
            quoteRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          )}
          style={{ transitionDelay: '600ms' }}
        >
          <p className="text-lg md:text-xl text-base-content/60 italic leading-relaxed">
            &ldquo;I believe technology is most valuable when it makes complex things feel simple.&rdquo;
          </p>
        </div>
      </div>
    </section>
  )
}
