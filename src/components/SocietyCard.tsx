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
      <Card className="w-full sm:w-80 md:w-96 m-2 sm:m-3 md:m-4 flex flex-col">
        <figure className="h-36 overflow-hidden shrink-0">
          <img src={img} alt={`Logo de ${society}${group ? ` - ${group}` : ''}`} className="h-full w-full object-cover" />
        </figure>
        <div className="p-6 space-y-2 flex-1 flex flex-col justify-center">
          <h2 className="text-heading-3">{society}</h2>
          {group && <h3 className="text-body-sm text-base-content/60">{group}</h3>}
          <p className="text-body-sm text-base-content/40">{period}</p>
        </div>
      </Card>
    </div>
  )
}
