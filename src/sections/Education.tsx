'use client'
import EducationCard from '../components/EducationCard'
import Section from '../components/Section'
import { useMediaQuery } from 'usehooks-ts'
import { education } from '../../data/education'

export default function Education() {
  const isLargeDevice = useMediaQuery('only screen and (min-width : 1024px)')
  return (
    <Section id="education" label="FORMATION" title="Parcours académique">
      <ul
        className="timeline lg:grid lg:grid-cols-4 timeline-vertical lg:timeline-horizontal"
        {...(!isLargeDevice && { style: { '--timeline-col-start': '52px' } as React.CSSProperties })}
      >
        {education.map((edu) => (
          <EducationCard key={`${edu.year}-${edu.name}`} {...edu} />
        ))}
      </ul>
    </Section>
  )
}
