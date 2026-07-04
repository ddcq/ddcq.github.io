'use client'

import Card from './Card'

interface EducationCardProps {
  year: string
  name: string
  org?: string
}

function GraduationIcon() {
  return (
    <svg className="w-5 h-5 text-primary/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
    </svg>
  )
}

export default function EducationCard({ year, name, org }: EducationCardProps) {
  return (
    <li>
      <hr />
      <div className="timeline-start text-body-sm font-semibold text-muted border border-white/5 bg-surface/50 px-3 py-1 rounded-lg">
        {year}
      </div>
      <div className="timeline-middle flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 border border-primary/20">
        <GraduationIcon />
      </div>
      <div className="timeline-end">
        <Card className="p-4 sm:p-5">
          <h3 className="text-heading-3">{name}</h3>
          {org && <p className="text-body-sm text-muted mt-1">{org}</p>}
        </Card>
      </div>
      <hr />
    </li>
  )
}
