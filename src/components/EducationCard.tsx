'use client'

import Card from './Card'

interface EducationCardProps {
  year: string
  name: string
  org?: string
}

export default function EducationCard({ year, name, org }: EducationCardProps) {
  return (
    <li>
      <hr />
      <div className="timeline-start">{year}</div>
      <div className="timeline-middle text-4xl">👨‍🎓</div>
      <div className="timeline-end">
        <Card className="p-4">
          <h3 className="text-heading-3">{name}</h3>
          {org && <p className="text-body-sm italic text-[oklch(var(--bc)/0.6)] mt-1">{org}</p>}
        </Card>
      </div>
      <hr />
    </li>
  )
}
