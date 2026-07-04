'use client'

import { ReactNode } from 'react'
import cx from '../utils/classnames'
import Card from '../components/Card'
import Section from '../components/Section'
import { useReveal } from '../hooks/useReveal'

interface PhilosophyCardProps {
  icon: ReactNode
  title: string
  phrase: string
}

function PhilosophyCard({ icon, title, phrase }: PhilosophyCardProps) {
  const { ref, revealed } = useReveal()

  return (
    <Card
      innerRef={ref}
      className={cx(
        'p-6 sm:p-8 lg:p-10 flex flex-col gap-5',
        'reveal reveal-slide-up',
        revealed && 'reveal-visible'
      )}
    >
      <div className="w-10 h-10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <h3 className="text-heading-3">{title}</h3>
      <p className="text-body text-text/60 leading-relaxed">{phrase}</p>
    </Card>
  )
}

export default function Philosophy() {
  return (
    <Section
      id="philosophy"
      label="ENGINEERING PHILOSOPHY"
      title="Comment je construis"
      subtitle="Principes qui guident mon travail au quotidien."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4l3 3" />
            </svg>
          }
          title="..."
          phrase="..."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          }
          title="..."
          phrase="..."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M9 3v2m6-2v2M9 19v2m6-2v2" />
              <rect x="3" y="7" width="18" height="10" rx="1" />
              <circle cx="12" cy="12" r="1" fill="currentColor" />
            </svg>
          }
          title="..."
          phrase="..."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          }
          title="..."
          phrase="..."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          }
          title="..."
          phrase="..."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M2 20h20" />
              <path d="M4 16l4-8 4 4 4-8 4 8" />
            </svg>
          }
          title="..."
          phrase="..."
        />
      </div>
    </Section>
  )
}
