'use client'
import { Icon } from '@/components/Icon'
import { ReactNode, useEffect, useState } from 'react'
import cx from '@/utils/classnames'
import ClockSvg from './Clock'

const NAV_LINKS = [
  { href: '#presentation', label: 'Home' },
  { href: '#philosophy', label: 'Philosophie' },
  { href: '#skills', label: 'Compétences' },
  { href: '#society', label: 'Carrière' },
  { href: '#education', label: 'Formation' },
  { href: '#portfolio', label: 'Projets' },
  { href: '#about', label: 'À propos' },
]

export default function Header() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('presentation')
    if (!hero) return

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return (
    <header
      className={cx(
        'fixed top-4 left-1/2 -translate-x-1/2 z-50',
        'transition-all duration-500 ease-out',
        visible
          ? 'translate-y-0 opacity-100'
          : '-translate-y-24 opacity-0 pointer-events-none'
      )}
      style={{ maxWidth: '1280px', width: 'calc(100% - 32px)' }}
    >
      <nav className="ds-nav flex items-center justify-between h-16 px-4 select-none">

        {/* ── Left: logo + hamburger ── */}
        <div className="flex items-center gap-2">
          <div className="dropdown">
            <div
              tabIndex={0}
              role="button"
              aria-label="Menu de navigation"
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-base-content/10 transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-base-content/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </div>
            <ul
              tabIndex={0}
              className="menu menu-lg dropdown-content mt-3 z-[1] w-56 rounded-2xl border border-base-content/10 bg-base-200/90 backdrop-blur-xl p-2 shadow-xl space-y-0.5"
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-base-content/60 hover:text-base-content/90 hover:bg-base-content/10 rounded-xl px-3 py-2 transition-colors duration-250"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <img
            src="/images/portrait.jpg"
            alt="Portrait Denis DECLERCQ"
            className="hidden sm:block w-8 h-8 rounded-full object-cover ml-1"
          />
        </div>

        {/* ── Center: nav links (desktop) ── */}
        <div className="hidden lg:flex items-center gap-0.5">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="nav-link">
              {link.label}
            </a>
          ))}
        </div>

        {/* ── Right: actions ── */}
        <div className="flex items-center gap-0.5">
          <IconButton href="/theme-selector" ariaLabel="Thèmes" iconSvg={<PaletteSvg />} />
          <IconButton href="/clock" ariaLabel="Horloge" iconSvg={<ClockSvg />} />
        </div>
      </nav>
    </header>
  )
}

function PaletteSvg() {
  return (
    <svg className="fill-current" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="17" cy="17" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="8" cy="17" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="6.5" cy="10.5" r="0.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="3" r="0.5" fill="currentColor" stroke="none" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.4-.2-.3-.3-.6-.3-1 0-1.1.9-2 2-2h2c3.3 0 6-2.7 6-6 0-4.4-3.6-8-8-8z" />
    </svg>
  )
}

function IconButton({ href, iconSvg, ariaLabel }: { href: string; iconSvg: ReactNode; ariaLabel: string }) {
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      className="flex items-center justify-center w-10 h-10 rounded-full text-base-content/50 hover:text-base-content/90 hover:bg-base-content/10 transition-all duration-250 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
    >
      <Icon className="fill-current" width={18} height={18}>
        {iconSvg}
      </Icon>
    </a>
  )
}
