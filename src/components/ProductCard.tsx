'use client'

import cx from '../utils/classnames'
import Card from './Card'
import type { Project, ProjectStatus } from '../../data/projects'

const statusConfig: Record<ProjectStatus, { label: string; className: string }> = {
  shipped: { label: 'Shipped', className: 'text-primary' },
  live: { label: 'Live', className: 'text-accent' },
  production: { label: 'Production', className: 'text-primary' },
  completed: { label: 'Completed', className: 'text-muted' },
  released: { label: 'Released', className: 'text-secondary' },
}

const statusDot: Record<ProjectStatus, string> = {
  shipped: 'bg-primary',
  live: 'bg-accent',
  production: 'bg-primary',
  completed: 'bg-white/30',
  released: 'bg-secondary',
}

interface ProductCardProps {
  project: Project
  index: number
  revealed: boolean
}

export default function ProductCard({ project, index, revealed }: ProductCardProps) {
  const status = statusConfig[project.status]

  return (
    <div
      className={cx(
        'transition-all duration-400 ease-out',
        revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      )}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      <Card className="group flex flex-col h-full">
        {/* Hero Image 16:9 */}
        <div className="relative aspect-[16/10] overflow-hidden bg-surface">
          <img
            src={project.img}
            alt={`${project.project} — ${project.society}`}
            className="w-full h-full object-cover transition-transform duration-400 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(9,9,11,0.4)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
        </div>

        {/* Content */}
        <div className="flex flex-col gap-4 p-6 sm:p-8 flex-1">
          {/* Category + Status */}
          <div className="flex items-center justify-between">
            <span className="ds-label">{project.category}</span>
            <span className={cx('inline-flex items-center gap-1.5 text-caption font-semibold tracking-wide', status.className)}>
              <span className={cx('w-1.5 h-1.5 rounded-full', statusDot[project.status])} aria-hidden="true" />
              {status.label}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-heading-2 leading-tight -mt-1">{project.project}</h3>

          {/* Description */}
          <p className="text-body-sm text-text/50 leading-relaxed flex-1 line-clamp-3">
            {project.description}
          </p>

          {/* Technologies — small, secondary */}
          <div className="flex flex-wrap gap-1.5">
            {project.techs.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium text-text/40 bg-white/[0.03] border border-white/[0.04]"
              >
                {tech}
              </span>
            ))}
            {project.techs.length > 5 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium text-text/30">
                +{project.techs.length - 5}
              </span>
            )}
          </div>

          {/* Role + CTA */}
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
            <span className="text-caption text-text/30">{project.role}</span>
            <a
              href={project.path}
              className="inline-flex items-center gap-1.5 text-body-sm font-medium text-primary hover:text-primary/80 transition-colors duration-250"
            >
              Étude de cas
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </a>
          </div>
        </div>
      </Card>
    </div>
  )
}
