'use client'

import Section from '../components/Section'
import ProductCard from '../components/ProductCard'
import { useReveal } from '../hooks/useReveal'
import { projects } from '../../data/projects'

export default function Portfolio() {
  const { ref, revealed } = useReveal()

  return (
    <Section
      id="portfolio"
      label="PROJETS"
      title="Études de cas"
      subtitle="Solutions réelles, résultats concrets"
    >
      <div
        ref={ref}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {projects.map((project, index) => (
          <ProductCard key={project.slug} project={project} index={index} revealed={revealed} />
        ))}
      </div>
    </Section>
  )
}
