'use client'
import SocietyCard from '../components/SocietyCard'
import Section from '../components/Section'
import { companies } from '../../data/companies'

export default function Society() {
  return (
    <Section
      id="society"
      label="CARRIÈRE"
      title="Entreprises & Missions"
      subtitle="Les équipes qui m'ont fait confiance"
    >
      <div className="flex flex-wrap justify-center">
        {companies.map((company) => (
          <SocietyCard key={company.society} {...company} />
        ))}
      </div>
    </Section>
  )

}

