'use client'

import { ReactNode } from 'react'
import cx from '../utils/classnames'
import Card from '../components/Card'
import Section from '../components/Section'
import { useReveal } from '../hooks/useReveal'

interface PhilosophyCardProps {
  icon: ReactNode
  title: string
  phrase: string
}

function PhilosophyCard({ icon, title, phrase }: PhilosophyCardProps) {
  const { ref, revealed } = useReveal()

  return (
    <Card
      innerRef={ref}
      className={cx(
        'p-6 sm:p-8 lg:p-10 flex flex-col gap-5',
        'reveal reveal-slide-up',
        revealed && 'reveal-visible'
      )}
    >
      <div className="w-10 h-10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <h3 className="text-heading-3">{title}</h3>
      <p className="text-body text-text/60 leading-relaxed">{phrase}</p>
    </Card>
  )
}

export default function Philosophy() {
  return (
    <Section
      id="philosophy"
      label="ENGINEERING PHILOSOPHY"
      title="Comment je construis"
      subtitle="Principes qui guident mon travail au quotidien."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M3 7.5 12 3l9 4.5-9 4.5L3 7.5Z" />
              <path d="M3 12.5 12 17l9-4.5" />
              <path d="M3 17.5 12 22l9-4.5" />
            </svg>
          }
          title="Construire simple"
          phrase="Je privilégie des architectures simples, lisibles et évolutives. La meilleure solution est souvent celle qui reste compréhensible plusieurs années après sa mise en production."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          }
          title="L'expérience avant la technologie"
          phrase="Une technologie n'est qu'un moyen. Je conçois d'abord des expériences fluides, rapides et intuitives, puis je choisis les outils les plus adaptés pour les réaliser."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M12 3v2.25M12 21v-2.25M3 12h2.25M18.75 12H21M5.636 5.636l1.591 1.591M16.773 16.773l1.591 1.591M5.636 18.364l1.591-1.591M16.773 7.227l1.591-1.591" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          }
          title="La performance est une fonctionnalité"
          phrase="Une interface doit être agréable à utiliser, quelle que soit la machine. J'accorde autant d'importance à la fluidité, au temps de chargement et à la réactivité qu'aux fonctionnalités."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" />
            </svg>
          }
          title="Expérimenter pour progresser"
          phrase="Je consacre une partie de mon temps à explorer de nouvelles idées : intelligence artificielle, vision par ordinateur, jeux, interfaces interactives ou génération de contenu. Ces expérimentations nourrissent ensuite mes projets professionnels."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M21 21H6.75a2.25 2.25 0 0 1-2.25-2.25V3m15 6-6-6m-6 6 6-6" />
              <path d="M3 21h18" />
            </svg>
          }
          title="Penser produit"
          phrase="Au-delà du code, je cherche à comprendre les usages, les contraintes métier et les besoins des utilisateurs afin de construire des solutions réellement utiles."
        />
        <PhilosophyCard
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
              <path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
          }
          title="Ne jamais cesser d'apprendre"
          phrase="Les technologies évoluent rapidement. J'aime sortir de ma zone de confort, apprendre de nouveaux outils et remettre en question mes habitudes lorsque cela permet de concevoir de meilleurs logiciels."
        />
      </div>
    </Section>
  )
}
