import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

export function ArrowUpRight(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
      <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ArrowDown(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
      <path d="M12 4v16m0 0-6-6m6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ArrowUp(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
      <path d="M12 20V4m0 0-6 6m6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SoundIcon({ on, ...props }: P & { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}>
      <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z" strokeLinejoin="round" />
      {on ? (
        <>
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.5 7.5 0 0 1 0 10.4" strokeLinecap="round" />
        </>
      ) : (
        <path d="m15.5 9.5 4.5 5m0-5-4.5 5" strokeLinecap="round" />
      )}
    </svg>
  )
}

export function EmailIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
      <path d="m4.4 7 7.6 6 7.6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ClockIcon(props: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3.2 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Sigil(props: P) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
      <ellipse cx="24" cy="24" rx="21" ry="8.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" transform="rotate(-28 24 24)" />
      <circle cx="24" cy="24" r="4.2" fill="currentColor" />
      <circle cx="39.5" cy="13.5" r="1.8" fill="currentColor" />
    </svg>
  )
}

export function CornerTicks(props: P) {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1" preserveAspectRatio="none" aria-hidden="true" {...props}>
      <path d="M0 14V0h14M86 0h14v14M100 86v14H86M14 100H0V86" />
    </svg>
  )
}
