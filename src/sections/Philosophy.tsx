'use client'

import cx from '../utils/classnames'
import Card from '../components/Card'
import Section from '../components/Section'

const principles = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
        <path d="M9.75 17.25v-.75A2.25 2.25 0 0 1 12 14.25h0a2.25 2.25 0 0 1 2.25 2.25v.75M9.75 17.25h4.5M9.75 17.25a9.726 9.726 0 0 1-2.25-1.5M14.25 17.25a9.726 9.726 0 0 0 2.25-1.5" />
        <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        <path d="M12 2.25v1.5M2.25 12h1.5M20.25 12h1.5M12 20.25v1.5" />
        <circle cx="12" cy="9.75" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    ),
    title: 'Comprendre avant de coder',
    text: 'Je commence par comprendre le besoin, les usages et les contraintes avant de chercher une solution technique.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
        <path d="M3.75 21V8.25l8.25-5.25 8.25 5.25V21" />
        <path d="M3.75 13.5 12 18.75l8.25-5.25" />
        <path d="M12 18.75V21" />
        <path d="M8.25 12 12 10.5 15.75 12" />
        <path d="M8.25 15 12 13.5 15.75 15" />
      </svg>
    ),
    title: 'Concevoir pour durer',
    text: 'Je privilégie des architectures simples, modulaires et maintenables afin de faciliter les évolutions futures.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
        <path d="M3.75 13.5l6-6 3.75 3.75 6-6" />
        <path d="M21 9.75v-6h-6" />
        <path d="M16.5 16.5A7.5 7.5 0 1 1 21 12" strokeLinecap="round" />
      </svg>
    ),
    title: 'La performance compte',
    text: 'Une interface fluide et réactive fait partie intégrante de l\'expérience utilisateur.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
        <path d="M9.75 3.75v3m0 0-2.25-2.25m2.25 2.25 2.25-2.25" />
        <path d="M14.25 20.25v-3m0 0 2.25 2.25m-2.25-2.25-2.25 2.25" />
        <path d="M3.75 14.25h3m0 0-2.25-2.25m2.25 2.25-2.25 2.25" />
        <path d="M20.25 9.75h-3m0 0 2.25-2.25m-2.25 2.25 2.25 2.25" />
        <circle cx="12" cy="12" r="2.25" />
      </svg>
    ),
    title: 'Expérimenter en continu',
    text: 'Je consacre du temps à explorer de nouvelles technologies afin d\'enrichir mes pratiques professionnelles.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
        <path d="M21 12a9 9 0 1 1-9-9" strokeLinecap="round" />
        <path d="M12 12 21 3" />
        <path d="m15.75 3 5.25-.001v5.251" />
      </svg>
    ),
    title: 'Penser produit',
    text: 'Je cherche toujours à créer des logiciels utiles, agréables à utiliser et adaptés aux besoins réels.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
        <path d="M12 4.5v15m0 0-3.75-3.75M12 19.5l3.75-3.75" />
        <path d="M4.5 12h15m0 0-3.75-3.75M19.5 12l-3.75 3.75" />
      </svg>
    ),
    title: 'Partager et transmettre',
    text: 'J\'accorde une grande importance au code lisible, à la documentation et au partage de connaissances.',
  },
]

export default function Philosophy() {
  return (
    <Section
      id="philosophy"
      label="ENGINEERING PHILOSOPHY"
      title="Comment je construis"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {principles.map((p, i) => (
          <div
            key={p.title}
            className="reveal reveal-slide-up"
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            <Card className="p-6 sm:p-8 lg:p-10 flex flex-col gap-5 h-full">
              <div className="w-10 h-10 flex items-center justify-center text-primary">
                {p.icon}
              </div>
              <h3 className="text-heading-3">{p.title}</h3>
              <p className="text-body text-text/60 leading-relaxed">{p.text}</p>
            </Card>
          </div>
        ))}
      </div>
    </Section>
  )
}
