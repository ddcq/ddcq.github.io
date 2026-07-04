'use client'

import cx from '../utils/classnames'
import Card from './Card'
import type { Project } from '../../data/projects'

interface AsgardCardProps {
  project: Project
  revealed: boolean
}

function AsgardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
      <path d="M22 12l-10 5-10-5" strokeWidth="0.5" opacity="0.4" />
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export default function AsgardCard({ project, revealed }: AsgardCardProps) {
  const roles = project.role.split(' / ')

  return (
    <div
      className={cx(
        'transition-all duration-400 ease-out',
        revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
    >
      <Card className="overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          {/* Image side */}
          <div className="relative w-full lg:w-1/2 min-h-[280px] lg:min-h-[420px] overflow-hidden bg-surface">
            <img
              src={project.img}
              alt={project.project}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[rgba(9,9,11,0.6)] to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(9,9,11,0.4)] to-transparent lg:bg-none" />
          </div>

          {/* Content side */}
          <div className="w-full lg:w-1/2 p-8 sm:p-10 lg:p-12 flex flex-col gap-6">
            {/* Icon + Status */}
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 flex items-center justify-center text-secondary bg-secondary/10 rounded-xl ring-1 ring-secondary/20">
                <AsgardIcon />
              </div>
              <span className="inline-flex items-center gap-1.5 text-caption font-semibold tracking-wide text-secondary">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" aria-hidden="true" />
                Released
              </span>
            </div>

            {/* Category */}
            <span className="ds-label">{project.category}</span>

            {/* Title */}
            <h3 className="text-display leading-tight -mt-2">{project.project}</h3>

            {/* Description */}
            <p className="text-body text-text/50 leading-relaxed">
              {project.description}
            </p>

            {/* Roles */}
            <div className="space-y-2">
              {roles.map((role) => (
                <div key={role} className="flex items-center gap-3 text-body-sm text-text/40">
                  <span className="w-1 h-1 rounded-full bg-secondary/50 shrink-0" />
                  {role}
                </div>
              ))}
            </div>

            {/* Technologies */}
            <div className="flex flex-wrap gap-2">
              {project.techs.map((tech) => (
                <span key={tech} className="ds-badge text-caption">
                  {tech}
                </span>
              ))}
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              {project.buttons.map((btn) => (
                <a
                  key={btn.label}
                  href={btn.href}
                  className={
                    btn.variant === 'primary'
                      ? 'ds-btn-primary px-6 py-3 text-body-sm'
                      : 'ds-btn-ghost px-6 py-3 text-body-sm'
                  }
                >
                  {btn.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
