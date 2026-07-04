'use client'

import ProjectCard from '../components/ProjectCard'
import Section from '../components/Section'
import { projects } from '../../data/projects'

export default function Portfolio() {
  return (
    <Section
      id="portfolio"
      label="PROJETS"
      title="Études de cas"
      subtitle="Solutions réelles, résultats concrets"
    >
      <div className="space-y-16">
        {projects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </div>
    </Section>
  )
}
