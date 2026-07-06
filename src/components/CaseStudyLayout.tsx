'use client'

import type { CaseStudy, CaseStudyImage } from '@/types/case-study'
import cx from '@/utils/classnames'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ParallaxBanner, ParallaxBannerLayer } from 'react-scroll-parallax'

function HeroImage({ image }: { image: CaseStudyImage }) {
  return (
    <ParallaxBanner className="min-h-[60vh] lg:min-h-screen">
      <ParallaxBannerLayer
        image={image.src}
        speed={-50}
        expanded={false}
        scale={[0.9, 1.6]}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-base-100/40 to-transparent" />
    </ParallaxBanner>
  )
}

export default function CaseStudyLayout({ study }: { study: CaseStudy }) {
  const router = useRouter()

  return (
    <>
      <button
        onClick={() => router.back()}
        className="fixed top-4 left-4 z-50 flex items-center gap-2 px-3 py-2 text-body-sm font-medium rounded-xl bg-base-100/80 backdrop-blur-md border border-base-content/10 text-base-content/70 hover:text-base-content hover:bg-base-100 transition-all duration-250"
        aria-label="Retour"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Retour
      </button>
      <Hero study={study} />
      <Section title={study.overview.title} image={study.overview.image}>
        {study.overview.content}
      </Section>
      <Section title={study.challenge.title} image={study.challenge.image}>
        {study.challenge.content}
      </Section>
      <Section title={study.solution.title} image={study.solution.image}>
        {study.solution.content}
      </Section>

      <ArchitectureSection
        description={study.architecture.description}
        techs={study.architecture.techs}
        image={study.architecture.image}
      />

      <HighlightsSection highlights={study.highlights} />

      <Section title={study.lessons.title} image={study.lessons.image}>
        {study.lessons.content}
      </Section>

      <NextProject next={study.next} />
    </>
  )
}

function Hero({ study }: { study: CaseStudy }) {
  return (
    <>
      <ParallaxBanner className="min-h-[70vh] lg:min-h-screen">
        <ParallaxBannerLayer
          image={study.hero.image}
          speed={-60}
          expanded={false}
          scale={[1, 1.8]}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-base-100/50 to-base-100/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-body-sm uppercase tracking-widest text-base-content/50 mb-4">
              {study.hero.context}
            </p>
            <h1 className="text-display text-base-content mb-6 leading-tight">
              {study.hero.title}
            </h1>
            <p className="text-heading-1 text-base-content/80 mb-8 max-w-2xl mx-auto">
              {study.hero.tagline}
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-body-sm text-base-content/60">
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                {study.hero.role}
              </span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                {study.hero.company}
              </span>
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                {study.hero.period}
              </span>
            </div>
          </div>
        </div>
      </ParallaxBanner>
      <div className="flex justify-center -mt-16 relative z-10">
        <div className="w-6 h-10 border-2 border-base-content/30 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-base-content/50 rounded-full mt-2 animate-bounce" />
        </div>
      </div>
    </>
  )
}

function Section({
  title,
  children,
  image,
}: {
  title?: string
  children: React.ReactNode
  image?: CaseStudyImage
}) {
  return (
    <section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-20 lg:py-32">
        {title && <h2 className="ds-section-title mb-8">{title}</h2>}
        <div className="text-body text-base-content/70 leading-relaxed space-y-4 max-w-4xl">
          {children}
        </div>
      </div>
      {image && <HeroImage image={image} />}
    </section>
  )
}

function ArchitectureSection({
  description,
  techs,
  image,
}: {
  description: string
  techs: string[]
  image?: CaseStudyImage
}) {
  return (
    <section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-20 lg:py-32">
        <h2 className="ds-section-title mb-8">Architecture</h2>
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="text-body text-base-content/70 leading-relaxed space-y-4">
            <p>{description}</p>
          </div>
          <div>
            <h3 className="text-heading-2 font-semibold text-base-content mb-4">
              Stack Technique
            </h3>
            <div className="flex flex-wrap gap-2">
              {techs.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1.5 text-body-sm font-medium rounded-full bg-base-200 text-base-content/80 border border-base-content/10"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      {image && <HeroImage image={image} />}
    </section>
  )
}

function HighlightsSection({
  highlights,
}: {
  highlights: CaseStudy['highlights']
}) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-20 lg:py-32">
      <h2 className="ds-section-title mb-12">Points Clés</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map((h, i) => (
          <div
            key={i}
            className="ds-card p-6 flex flex-col gap-3"
          >
            <span className="text-3xl">{h.emoji}</span>
            <h3 className="text-heading-3 font-semibold text-base-content">
              {h.title}
            </h3>
            <p className="text-body text-base-content/60 leading-relaxed">
              {h.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

function NextProject({ next }: { next: CaseStudy['next'] }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-20 lg:py-32 border-t border-base-content/10">
      <p className="text-body-sm uppercase tracking-widest text-base-content/40 mb-4 text-center">
        Étude de cas suivante
      </p>
      <Link
        href={`/${next.slug}`}
        className="group block"
      >
        <div className="relative overflow-hidden rounded-2xl min-h-[40vh] lg:min-h-[50vh]">
          <ParallaxBanner className="absolute inset-0">
            <ParallaxBannerLayer
              image={next.image}
              speed={-30}
              expanded={false}
              scale={[1, 1.3]}
            />
          </ParallaxBanner>
          <div className="absolute inset-0 bg-gradient-to-t from-base-100 via-base-100/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <h3 className="text-heading-1 font-bold text-base-content text-center group-hover:scale-105 transition-transform duration-500">
              {next.title}
            </h3>
            <span className="mt-4 inline-flex items-center gap-2 text-primary text-body font-medium group-hover:gap-4 transition-all duration-300">
              Voir l'étude de cas
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </section>
  )
}
