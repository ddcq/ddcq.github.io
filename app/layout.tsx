import '@fontsource-variable/unbounded'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import type { Metadata, Viewport } from 'next'
import '../styles/globals.css'
import '../styles/experience.css'
import '../styles/chapters.css'
import '../styles/static.css'
import '../styles/case-study.css'
import '../styles/clock.css'
import Providers from './providers'

export const metadata: Metadata = {
  metadataBase: new URL('https://ddcq.github.io'),
  title: 'SIGNAL — Denis Declercq · Développeur web fullstack sénior',
  description:
    "Portfolio immersif de Denis Declercq : 26 ans à construire des systèmes. Un voyage 3D à travers six chapitres — le créateur, les systèmes, huit projets, le laboratoire et l'horizon.",
  keywords: [
    'Denis Declercq',
    'développeur fullstack',
    'frontend',
    'backend',
    'React',
    'Angular',
    'TypeScript',
    'Node.js',
    'Java',
    'Spring',
    'Three.js',
    'IA locale',
    'Paris',
  ],
  authors: [{ name: 'Denis Declercq' }],
  creator: 'Denis Declercq',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://ddcq.github.io',
    title: 'SIGNAL — Denis Declercq · Développeur web fullstack sénior',
    description:
      "26 ans à construire des systèmes. Un voyage immersif à travers le créateur, les systèmes, les projets et le laboratoire.",
    siteName: 'SIGNAL — Denis Declercq',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'SIGNAL — Portfolio immersif de Denis Declercq',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SIGNAL — Denis Declercq · Développeur web fullstack sénior',
    description: '26 ans à construire des systèmes. Un voyage immersif à travers projets, systèmes et laboratoire.',
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#04050d',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="cosmos">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
