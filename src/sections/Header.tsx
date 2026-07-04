'use client'
import { Icon } from '@/components/Icon'
import { ReactNode } from 'react'
import ClockSvg from './Clock'
import PaintSvg from './Paint'
export default function Header() {
  return (
    <header className="sticky top-0 z-50 navbar ds-surface">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="ds-btn-icon ds-btn-ghost bg-[oklch(var(--b1)/0.8)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
            </svg>
          </div>

          <ul tabIndex={0} className="menu menu-lg dropdown-content mt-3 z-[1] p-lg ds-card">
            <li>
              <a href="#presentation">Home</a>
            </li>
            <li>
              <a href="#skills">Compétences</a>
            </li>
            <li>
              <a href="#society">Carrière</a>
            </li>
            <li>
              <a href="#education">Formation</a>
            </li>
            <li>
              <a href="#portfolio">Projects</a>
            </li>
            <li>
              <a href="#about">A propos de moi</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="navbar-end gap-1">
        <IconButton href="/clock" iconSvg={<ClockSvg />} />
        <IconButton href="/theme-selector" iconSvg={<PaintSvg />} />
        <a href="/tank-3d" className="ds-btn-ghost">Headgames 3D</a>
      </div>
    </header>
  )
}
function IconButton({ href, iconSvg }: { href: string; iconSvg: ReactNode }) {
  return (
    <a href={href} className="ds-btn-icon ds-btn-ghost">
      <Icon className="fill-[oklch(var(--bc)/0.7)]" width={20} height={20}>
        {iconSvg}
      </Icon>
    </a>
  )
}
