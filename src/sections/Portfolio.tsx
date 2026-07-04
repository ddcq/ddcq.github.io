'use client'

import Section from '../components/Section'
import ProductCard from '../components/ProductCard'
import AsgardCard from '../components/AsgardCard'
import { useReveal } from '../hooks/useReveal'
import { projects } from '../../data/projects'

export default function Portfolio() {
  const { ref, revealed } = useReveal()
  const asgard = projects.find((p) => p.slug === 'oracle-asgard')
  const others = projects.filter((p) => p.slug !== 'oracle-asgard')

  return (
    <Section
      id="portfolio"
      label="PROJETS"
      title="Études de cas"
      subtitle="Solutions réelles, résultats concrets"
    >
      <div ref={ref} className="space-y-12">
        {asgard && <AsgardCard project={asgard} revealed={revealed} />}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {others.map((project, index) => (
            <ProductCard key={project.slug} project={project} index={index} revealed={revealed} />
          ))}
        </div>
      </div>
    </Section>
  )
}
