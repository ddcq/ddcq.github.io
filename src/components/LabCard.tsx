'use client'

import Card from './Card'
import StatusBadge from './StatusBadge'
import type { Lab } from '@/data/labs'
import cx from '../utils/classnames'
import { ReactNode } from 'react'

const labIcons: Record<string, ReactNode> = {
  'headgames': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0 6.75l2.25-1.313M12 21.75V19.5m0 2.25l-2.25-1.313m0-16.875L12 2.25l2.25 1.313M21 14.25v2.25l-2.25 1.313m-13.5 0L3 16.5v-2.25" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  'ai-workspace': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
    </svg>
  ),
  'computer-vision': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9.75a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25H4.5A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
  ),
  'generative-music': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
    </svg>
  ),
  'interactive-ui': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
    </svg>
  ),
  'oracle': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M12 2.25c-2.4 0-4.5 1.8-4.5 4.5 0 1.8.9 3.3 2.25 4.2L9 15l3-1.5L15 15l-.75-4.05c1.35-.9 2.25-2.4 2.25-4.2 0-2.7-2.1-4.5-4.5-4.5Z" />
      <path d="M6.75 16.5a4.5 4.5 0 0 0 4.5 3.75 4.5 4.5 0 0 0 4.5-3.75" />
      <path d="M12 20.25v1.5" />
    </svg>
  ),
  'ai-voice': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
      <path d="M18 9.75a6 6 0 0 1-12 0" strokeLinecap="round" />
    </svg>
  ),
  'creative-coding': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="m14.25 9.75 2.25 2.25-2.25 2.25M9.75 14.25 7.5 12l2.25-2.25" />
      <path d="M15 3.75H9a5.25 5.25 0 0 0-5.25 5.25v6a5.25 5.25 0 0 0 5.25 5.25h6a5.25 5.25 0 0 0 5.25-5.25V9a5.25 5.25 0 0 0-5.25-5.25Z" />
      <path d="m17.25 6.75-1.5 1.5" />
    </svg>
  ),
}

interface LabCardProps {
  lab: Lab
  index: number
  revealed: boolean
}

export default function LabCard({ lab, index, revealed }: LabCardProps) {
  return (
    <div
      className={cx(
        'transition-all duration-400 ease-out',
        revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <Card className="p-6 sm:p-8 flex flex-col gap-5 h-full group">
        {/* Icon */}
        <div className="w-12 h-12 flex items-center justify-center text-primary/80 bg-primary/5 rounded-xl ring-1 ring-primary/10">
          {labIcons[lab.icon || 'creative-coding']}
        </div>

        {/* Title + Status */}
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-heading-3">{lab.title}</h3>
            <StatusBadge status={lab.status} />
          </div>
        </div>

        {/* Description */}
        <p className="text-body-sm text-base-content/60 leading-relaxed flex-1">
          {lab.description}
        </p>

        {/* Technologies */}
        <div className="flex flex-wrap gap-2">
          {lab.technologies.map((tech) => (
            <span key={tech} className="ds-badge text-caption">
              {tech}
            </span>
          ))}
        </div>

        {/* Link */}
        <div className="pt-1">
          <a
            href={lab.link || '#'}
            target={lab.link?.startsWith('http') ? '_blank' : undefined}
            rel={lab.link?.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="ds-link text-body-sm inline-flex items-center gap-1.5"
          >
            Learn more
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </a>
        </div>
      </Card>
    </div>
  )
}
