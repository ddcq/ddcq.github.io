'use client'
import { Icon } from '@/components/Icon'
import { ReactNode, useEffect, useRef, useState } from 'react'
import cx from '@/utils/classnames'
import ClockSvg from './Clock'

const NAV_LINKS = [
  { href: '#presentation', label: 'Home' },
  { href: '#portfolio', label: 'Projets' },
  { href: '#lab', label: 'Lab' },
  { href: '#society', label: 'Carrière' },
  { href: '#about', label: 'À propos' },
  { href: '#contact', label: 'Contact' },
]

export default function Header() {
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState('#presentation')
  const menuRef = useRef<HTMLUListElement>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map())
  const indicatorRef = useRef<HTMLSpanElement>(null)

  const toggleMenu = () => {
    if (document.activeElement === menuRef.current) {
      menuRef.current?.blur()
    }
  }

  /* ── Track active section via IntersectionObserver ── */
  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1))
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive('#' + entry.target.id)
            break
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  /* ── Move indicator to active link ── */
  useEffect(() => {
    const link = linkRefs.current.get(active)
    const indicator = indicatorRef.current
    if (!link || !indicator) return

    indicator.style.width = `${link.offsetWidth}px`
    indicator.style.left = `${link.offsetLeft}px`
  }, [active])

  /* ── Recalculate on resize ── */
  useEffect(() => {
    const onResize = () => {
      const link = linkRefs.current.get(active)
      const indicator = indicatorRef.current
      if (!link || !indicator) return
      indicator.style.width = `${link.offsetWidth}px`
      indicator.style.left = `${link.offsetLeft}px`
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [active])

  /* ── Header show/hide on hero ── */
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
      <nav className="ds-nav navbar h-16 px-4 select-none">

        {/* ── Left: burger + portrait ── */}
        <div className="navbar-start">
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              aria-label="Menu de navigation"
              onClick={toggleMenu}
              className="btn btn-ghost btn-circle"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </div>
            <ul
              ref={menuRef}
              tabIndex={-1}
              className="menu menu-lg dropdown-content bg-base-200/90 backdrop-blur-xl rounded-box z-1 mt-3 w-72 p-3 shadow-xl space-y-1"
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-base text-base-content/60 hover:text-base-content/90 hover:bg-base-content/10 rounded-xl px-4 py-3 min-h-[48px] transition-colors duration-250"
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

        {/* ── Center: nav links (desktop) with sliding indicator ── */}
        <div ref={navRef} className="navbar-center hidden lg:flex items-center gap-0.5 relative">
          <span
            ref={indicatorRef}
            className="absolute top-0 bottom-0 rounded-full border border-base-content/15 bg-base-content/5 transition-all duration-300 ease-out pointer-events-none"
          />
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              ref={(el) => { if (el) linkRefs.current.set(link.href, el) }}
              onClick={() => setActive(link.href)}
              className={cx('nav-link', active === link.href && 'nav-link--active')}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* ── Right: actions ── */}
        <div className="navbar-end">
          <a
            href="/theme-selector"
            aria-label="Thèmes"
            className="btn btn-ghost btn-circle"
          >
            <PaletteSvg />
          </a>
          <a
            href="/clock"
            aria-label="Horloge"
            className="btn btn-ghost btn-circle"
          >
            <Icon className="fill-current" width={18} height={18}>
              <ClockSvg />
            </Icon>
          </a>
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
