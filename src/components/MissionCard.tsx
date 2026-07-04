'use client'

import Card from './Card'

interface MissionCardProps {
  img: string
  society: string
  project: string
  description: string
  path?: string
}

export default function MissionCard({ img, society, project, description, path }: MissionCardProps) {
  return (
    <Card className="w-96 m-4">
      <figure className="h-36 overflow-hidden">
        <img src={img} alt={`Illustration du projet ${project} chez ${society}`} className="h-full w-full object-cover" />
      </figure>
      <div className="p-6 space-y-3">
        <h2 className="text-heading-3">{project}</h2>
        <h3 className="text-body-sm italic text-[oklch(var(--bc)/0.6)]">{society}</h3>
        <p className="text-body-sm text-[oklch(var(--bc)/0.7)]">{description}</p>
        {path && (
          <a className="ds-btn-primary inline-block" href={path}>Détails...</a>
        )}
      </div>
    </Card>
  )
}
