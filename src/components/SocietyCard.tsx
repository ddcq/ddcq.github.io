'use client'

import Card from './Card'
import cx from '../utils/classnames'
import { useInView } from 'react-intersection-observer'

interface SocietyCardProps {
  img: string
  society: string
  group: string
  period: string
}

export default function SocietyCard({ img, society, group, period }: SocietyCardProps) {
  const { inView, ref } = useInView({ triggerOnce: true })
  return (
    <div
      ref={ref}
      className={cx(
        'transition-all duration-250 ease-out',
        !inView && 'translate-y-8 opacity-0'
      )}
    >
      <Card className="w-96 m-4">
        <figure className="h-36 overflow-hidden">
          <img src={img} alt={`Logo de ${society}${group ? ` - ${group}` : ''}`} className="h-full w-full object-cover" />
        </figure>
        <div className="p-6 space-y-2">
          <h2 className="text-heading-3">{society}</h2>
          <h3 className="text-body-sm italic text-[oklch(var(--bc)/0.6)]">{group}</h3>
          <p className="text-body-sm text-[oklch(var(--bc)/0.5)]">{period}</p>
        </div>
      </Card>
    </div>
  )
}
