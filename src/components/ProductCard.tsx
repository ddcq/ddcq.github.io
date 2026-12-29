'use client'

import cx from '../utils/classnames'
import Card from './Card'
import type { Project } from '@/data/projects'

interface ProductCardProps {
  project: Project
  index: number
  revealed: boolean
}

export default function ProductCard({ project, index, revealed }: ProductCardProps) {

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
        <div className="relative aspect-[16/10] overflow-hidden bg-base-200">
          {project.img ? (
            <img
              src={project.img}
              alt={`${project.project} — ${project.society}`}
              className="w-full h-full object-cover transition-transform duration-400 ease-out group-hover:scale-[1.03]"
            />
          ) : project.logo ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950/60 via-base-200 to-base-300">
              <img src={project.logo} alt={`Logo du projet ${project.project}`} className="h-[58%] w-auto object-contain drop-shadow-[0_0_28px_rgba(139,92,246,0.45)]" />
            </div>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-base-100/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
        </div>

        {/* Content */}
        <div className="flex flex-col gap-4 p-6 sm:p-8 flex-1">
          <span className="ds-label">{project.category}</span>

          {/* Title */}
          <h3 className="text-heading-2 leading-tight -mt-1">{project.project}</h3>

          {/* Description */}
          <p className="text-body-sm text-base-content/50 leading-relaxed flex-1 line-clamp-3">
            {project.description}
          </p>

          {/* Technologies — small, secondary */}
          <div className="flex flex-wrap gap-1.5">
            {project.techs.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium text-base-content/40 bg-base-content/5 border border-base-content/5"
              >
                {tech}
              </span>
            ))}
            {project.techs.length > 5 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-caption font-medium text-base-content/30">
                +{project.techs.length - 5}
              </span>
            )}
          </div>

          {/* Role + CTA */}
          <div className="flex items-center justify-between pt-2 border-t border-base-content/5">
            <span className="text-caption text-base-content/30">{project.role}</span>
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
