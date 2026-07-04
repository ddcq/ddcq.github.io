import cx from '../utils/classnames'
import Card from '../components/Card'
import Section from '../components/Section'
import { useReveal } from '../hooks/useReveal'

const aboutCards = [
  {
    img: 'img/ia/c.webp',
    alt: 'Illustration développement',
    title: 'Expertise technique',
    content: (
      <>
        <p className="text-body text-text/70">
          <strong>Plus de 24 ans d'expérience</strong> dans le développement web, marqués par une adaptation constante aux évolutions technologiques.
        </p>
        <ul className="space-y-2 list-disc list-inside text-body-sm text-text/70">
          <li>Code clair, lisible et optimisé pour la performance</li>
          <li>Architecture orientée vers l'expérience utilisateur</li>
          <li>Expertise des systèmes complexes et legacy</li>
          <li>Migration vers des technologies modernes (React, TypeScript, microservices)</li>
        </ul>
      </>
    ),
  },
  {
    img: 'img/ia/b.webp',
    alt: 'Illustration collaboration',
    title: 'Collaboration & Leadership',
    content: (
      <ul className="space-y-2 list-disc list-inside text-body-sm text-text/70">
        <li><strong>Travail d'équipe</strong> : collaboration étroite avec les équipes techniques (Mainframe, DevOps, Product)</li>
        <li><strong>Intégration</strong> : connexion réussie entre technologies modernes et systèmes legacy</li>
        <li><strong>Mentoring</strong> : accompagnement des développeurs juniors et partage de connaissances</li>
        <li><strong>Vision transversale</strong> : solutions robustes et évolutives pour la pérennité des projets</li>
      </ul>
    ),
  },
  {
    img: 'img/ia/a.webp',
    alt: 'Illustration optimisation',
    title: 'Performance & Optimisation',
    content: (
      <ul className="space-y-2 list-disc list-inside text-body-sm text-text/70">
        <li><strong>Optimisation SQL</strong> : indexation avancée, réécriture de requêtes, réduction des temps de réponse</li>
        <li><strong>Architecture</strong> : allègement de la charge serveur, amélioration de la scalabilité</li>
        <li><strong>Production</strong> : identification proactive des problématiques critiques</li>
        <li><strong>Fiabilité</strong> : solutions concrètes pour améliorer les processus opérationnels</li>
      </ul>
    ),
  },
  {
    img: 'img/ia/d.webp',
    alt: 'Illustration vision',
    title: 'Ma vision du développement',
    content: (
        <>
          <h3 className="text-heading-3 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
            Pragmatisme technologique
          </h3>
          <p className="text-body-sm text-text/70 mb-4">
            Les technologies (Docker, microservices, NoSQL, Big Data) sont des <strong>outils au service de l'utilisateur</strong>. L'adoption d'une nouvelle technologie doit être motivée par un besoin réel, pas par l'effet de mode.
          </p>
          <h3 className="text-heading-3 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
            Automatisation & DevOps
          </h3>
          <p className="text-body-sm text-text/70 mb-4">
            Minimiser le temps sur les tâches répétitives pour se concentrer sur le code stratégique. Les IDE modernes, DevOps et CI/CD sont essentiels pour gagner en efficacité.
          </p>
          <h3 className="text-heading-3 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
            Agilité & amélioration continue
          </h3>
          <p className="text-body-sm text-text/70 mb-4">
            <strong>Scrum Master certifié</strong> : fervent défenseur des méthodes agiles. Flexibilité, collaboration et réactivité transforment radicalement la gestion de projets.
          </p>
          <h3 className="text-heading-3 mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
            Veille technologique
          </h3>
          <p className="text-body-sm text-text/70">
            L'évolution rapide de notre industrie exige une veille constante. Rester compétitif signifie anticiper les tendances et intégrer les meilleures pratiques.
          </p>
        </>
    ),
  },
]

export default function About() {
  return (
    <Section id="about" label="À PROPOS" title="Ma vision du développement">
      {aboutCards.map((card, i) => (
        <AboutCard key={i} {...card} index={i} />
      ))}
    </Section>
  )
}

function AboutCard({ img, alt, title, content, index }: typeof aboutCards[number] & { index: number }) {
  const { ref, revealed } = useReveal()

  return (
    <Card
      innerRef={ref}
      className={cx(
        'w-full sm:flex mt-8 first:mt-0',
        'reveal reveal-slide-up',
        revealed && 'reveal-visible'
      )}
    >
      <figure className="w-full sm:min-w-60 md:min-w-80 overflow-hidden shrink-0">
        <img src={img} alt={alt} className="h-48 sm:h-full w-full object-cover" />
      </figure>
      <div className="p-5 sm:p-6 space-y-4">
        <h2 className="text-heading-2">{title}</h2>
        {content}
      </div>
    </Card>
  )
}
