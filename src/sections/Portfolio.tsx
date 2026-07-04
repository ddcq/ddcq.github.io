'use client'

import Title from '../components/Title'
import ProjectCard from '../components/ProjectCard'
import { projects } from '../../data/projects'

export default function Portfolio() {
  return (
    <section id="portfolio" className="py-18 px-4 max-w-7xl mx-auto">
      <Title>Études de cas</Title>
      <div className="space-y-16 mt-10">
        {projects.map((project, index) => (
          <ProjectCard key={project.slug} project={project} index={index} />
        ))}
      </div>
    </section>
  )
}
