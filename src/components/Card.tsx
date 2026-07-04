import cx from '../utils/classnames'
import React from 'react'

type El = React.ReactElement
interface Props {
  front: El
  back: El
  className: string
}

export default function Card({ front, back, className }: Props) {
  return (
    <div className={cx(className, 'ds-card p-0')}>
      <div className="flex flex-col h-full">
        <div className="flex-1 flex flex-col items-center justify-center p-4 gap-3">
          {front}
        </div>
        <div className="border-t border-[oklch(var(--bc)/0.06)] p-4 bg-[oklch(var(--b2)/0.5)]">
          {back}
        </div>
      </div>
    </div>
  )
}
