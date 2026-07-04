import type { ReactNode } from 'react'
import cx from '../utils/classnames'

interface SectionProps {
  id?: string
  label?: string
  title: string
  subtitle?: string
  className?: string
  children: ReactNode
  asFooter?: boolean
}

export default function Section({
  id,
  label,
  title,
  subtitle,
  className,
  children,
  asFooter,
}: SectionProps) {
  const Tag = asFooter ? 'footer' : 'section'

  return (
    <Tag id={id} className={cx('ds-section', className)} aria-label={id ? `${title}` : undefined}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="ds-section-header">
          {label && (
            <span className="ds-section-label">{label}</span>
          )}
          <h2 className="ds-section-title">{title}</h2>
          {subtitle && (
            <p className="ds-section-subtitle">{subtitle}</p>
          )}
        </div>
        <div className="ds-section-content">
          {children}
        </div>
      </div>
    </Tag>
  )
}
