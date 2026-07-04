import { Children } from 'react'
import Link from 'next/link'

interface BreadcrumbsProps {
  breadcrumbs: string
}

export default function Breadcrumbs({ breadcrumbs }: BreadcrumbsProps) {
  return (
    <nav className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 lg:px-12 h-14 border-b border-white/5 bg-[rgba(9,9,11,0.8)] backdrop-blur-md">
      <div className="flex items-center gap-2 text-body-sm">
        <Link href="/" className="text-muted hover:text-text transition-colors duration-250">
          Home
        </Link>
        {Children.map(breadcrumbs.split('|'), (label) => (
          <>
            <span className="text-white/10 mx-1" aria-hidden="true">/</span>
            <span className="text-text/60">{label}</span>
          </>
        ))}
      </div>
    </nav>
  )
}
