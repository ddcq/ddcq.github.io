import type { LabStatus } from '../../data/labs'
import cx from '../utils/classnames'

interface StatusBadgeProps {
  status: LabStatus
}

const statusConfig: Record<LabStatus, { label: string; className: string }> = {
  active: {
    label: 'Active',
    className: 'text-primary',
  },
  research: {
    label: 'Research',
    className: 'text-secondary',
  },
  prototype: {
    label: 'Prototype',
    className: 'text-accent',
  },
  released: {
    label: 'Released',
    className: 'text-muted',
  },
}

const dotColors: Record<LabStatus, string> = {
  active: 'bg-primary',
  research: 'bg-secondary',
  prototype: 'bg-accent',
  released: 'bg-white/30',
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 text-caption font-semibold tracking-wide',
        config.className
      )}
    >
      <span className={cx('w-1.5 h-1.5 rounded-full', dotColors[status])} aria-hidden="true" />
      {config.label}
    </span>
  )
}
