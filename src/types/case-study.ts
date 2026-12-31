import type { ReactNode } from 'react'

export interface CaseStudyImage {
  src: string
  alt?: string
}

interface CaseStudySection {
  title?: string
  content: ReactNode
  image?: CaseStudyImage
}

interface CaseStudyHighlight {
  emoji: string
  title: string
  description: string
}

interface CaseStudyHero {
  title: string
  tagline: string
  role: string
  company: string
  period: string
  image?: string
  logo?: string
  context?: string
}

interface CaseStudyNext {
  title: string
  slug: string
  image?: string
  logo?: string
}

export interface CaseStudy {
  slug: string
  hero: CaseStudyHero
  overview: CaseStudySection
  challenge: CaseStudySection
  solution: CaseStudySection
  architecture: {
    description: string
    techs: string[]
    image?: CaseStudyImage
  }
  highlights: CaseStudyHighlight[]
  lessons: CaseStudySection
  next: CaseStudyNext
}
