'use client'

import cx from '../utils/classnames'
import { useInView } from 'react-intersection-observer'
import Card from './Card'
import { Project } from '../../data/projects'

interface ProjectCaseStudyProps {
  project: Project
  index: number
}

export default function ProjectCaseStudy({ project, index }: ProjectCaseStudyProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <div
      ref={ref}
      className={cx(
        'w-full transition-all duration-[700ms] ease-out',
        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      )}
    >
      <Card className="w-full overflow-hidden">
        <div
          className={cx(
            'flex flex-col lg:flex-row',
            index % 2 === 1 && 'lg:flex-row-reverse'
          )}
        >
          {/* Image */}
          <div className="w-full lg:w-[55%] min-h-[320px] lg:min-h-[600px] overflow-hidden">
            <img
              src={project.img}
              alt={`${project.project} — ${project.society}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content */}
          <div className="w-full lg:w-[45%] p-10 lg:p-14 flex flex-col gap-8">
            {/* Title block */}
            <div>
              <span className="text-caption font-semibold uppercase tracking-[0.15em] text-muted">
                {project.society}
              </span>
              <h3 className="text-heading-1 mt-2">{project.project}</h3>
              <p className="text-body text-text/50 mt-3 leading-relaxed">
                {project.description}
              </p>
            </div>

            <CaseSection label="Contexte">{project.context}</CaseSection>
            <CaseSection label="Défi">{project.challenge}</CaseSection>

            {/* Technologies */}
            <div>
              <span className="text-caption font-semibold uppercase tracking-[0.15em] text-muted">
                Technologies
              </span>
              <div className="flex flex-wrap gap-2 mt-3">
                {project.techs.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center px-3 py-1 rounded-full text-caption font-medium bg-white/5 text-text/60"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <CaseSection label="Résultat">{project.result}</CaseSection>

            {/* Actions */}
            {project.buttons.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {project.buttons.map((btn) => (
                  <a
                    key={btn.label}
                    href={btn.href}
                    className={
                      btn.variant === 'primary'
                        ? 'ds-btn-primary px-5 py-2.5 text-body-sm'
                        : 'ds-btn-ghost px-5 py-2.5 text-body-sm'
                    }
                  >
                    {btn.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}

function CaseSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-caption font-semibold uppercase tracking-[0.15em] text-muted">
        {label}
      </span>
      <div className="text-body-sm text-text/70 mt-2 leading-relaxed">
        {children}
      </div>
    </div>
  )
}
