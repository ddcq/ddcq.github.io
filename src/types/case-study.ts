import type { ReactNode } from 'react'

export interface CaseStudyImage {
  src: string
  alt?: string
}

export interface CaseStudySection {
  title?: string
  content: ReactNode
  image?: CaseStudyImage
}

export interface CaseStudyHighlight {
  emoji: string
  title: string
  description: string
}

export interface CaseStudyHero {
  title: string
  tagline: string
  role: string
  company: string
  period: string
  image?: string
  logo?: string
  context?: string
}

export interface CaseStudyNext {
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
