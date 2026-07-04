'use client'

import Section from '../components/Section'
import LabCard from '../components/LabCard'
import { useReveal } from '../hooks/useReveal'
import { labs } from '../../data/labs'

export default function Lab() {
  const { ref, revealed } = useReveal()

  return (
    <Section
      id="lab"
      label="ENGINEERING LAB"
      title="Exploring ideas beyond client projects"
      subtitle="Cette section rassemble les expérimentations personnelles qui me permettent d'explorer de nouvelles technologies, de nouveaux usages et de nouvelles approches."
    >
      <div
        ref={ref}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {labs.map((lab, index) => (
          <LabCard key={lab.id} lab={lab} index={index} revealed={revealed} />
        ))}
      </div>
    </Section>
  )
}
