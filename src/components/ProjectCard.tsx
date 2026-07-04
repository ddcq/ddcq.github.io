'use client'

import cx from '../utils/classnames'
import { useInView } from 'react-intersection-observer'
import Card from './Card'
import { Project } from '../../data/projects'

interface ProjectCardProps {
  project: Project
  index: number
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <div
      ref={ref}
      className={cx(
        'w-full transition-all duration-[600ms] ease-out',
        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      )}
    >
      <Card className="w-full">
        <div
          className={cx(
            'flex flex-col lg:flex-row',
            index % 2 === 1 && 'lg:flex-row-reverse'
          )}
        >
          {/* Image: ~55% */}
          <div className="w-full lg:w-[55%] min-h-[280px] lg:min-h-[400px] overflow-hidden">
            <img
              src={project.img}
              alt={`${project.project} — ${project.society}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content: ~45% */}
          <div className="w-full lg:w-[45%] p-8 lg:p-10 space-y-6 flex flex-col justify-center">
            {/* Title */}
            <div>
              <h3 className="text-heading-2 font-bold tracking-tight">
                {project.project}
              </h3>
              <p className="text-body text-[oklch(var(--bc)/0.5)] mt-1">
                {project.society} &middot; {project.description}
              </p>
            </div>

            {/* Contexte */}
            <Section label="Contexte">
              <p>{project.context}</p>
            </Section>

            {/* Défi */}
            <Section label="Défi">
              <p>{project.challenge}</p>
            </Section>

            {/* Solution */}
            <Section label="Solution">
              <p>{project.solution}</p>
            </Section>

            {/* Architecture */}
            <Section label="Architecture">
              <p>{project.architecture}</p>
            </Section>

            {/* Technologies */}
            <div>
              <span className="text-caption font-semibold uppercase tracking-wider text-[oklch(var(--bc)/0.4)]">
                Technologies
              </span>
              <div className="flex flex-wrap gap-2 mt-2">
                {project.techs.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center px-3 py-1 rounded-full text-caption font-medium bg-[oklch(var(--bc)/0.06)] text-[oklch(var(--bc)/0.6)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Résultat */}
            <Section label="Résultat">
              <p>{project.result}</p>
            </Section>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              {project.buttons.map((btn) => (
                <a
                  key={btn.label}
                  href={btn.href}
                  className={
                    btn.variant === 'primary'
                      ? 'ds-btn-primary px-5 py-2.5 text-body-sm'
                      : 'ds-btn-ghost px-5 py-2.5 text-body-sm border border-[oklch(var(--bc)/0.1)]'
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

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-caption font-semibold uppercase tracking-wider text-[oklch(var(--bc)/0.4)]">
        {label}
      </span>
      <div className="text-body-sm text-[oklch(var(--bc)/0.7)] mt-1 leading-relaxed">
        {children}
      </div>
    </div>
  )
}
