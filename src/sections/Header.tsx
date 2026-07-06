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
              className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/5 transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </div>
            <ul
              tabIndex={0}
              className="menu menu-lg dropdown-content mt-3 z-[1] w-56 rounded-2xl border border-white/10 bg-[rgba(15,15,18,0.9)] backdrop-blur-xl p-2 shadow-xl space-y-0.5"
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-white/60 hover:text-white/90 hover:bg-white/5 rounded-xl px-3 py-2 transition-colors duration-250"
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
          <IconButton href="/clock" iconSvg={<ClockSvg />} />
        </div>
      </nav>
    </header>
  )
}

function IconButton({ href, iconSvg }: { href: string; iconSvg: ReactNode }) {
  return (
    <a
      href={href}
      aria-label="Horloge"
      className="flex items-center justify-center w-10 h-10 rounded-full text-white/50 hover:text-white/90 hover:bg-white/5 transition-all duration-250 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
    >
      <Icon className="fill-current" width={18} height={18}>
        {iconSvg}
      </Icon>
    </a>
  )
}
