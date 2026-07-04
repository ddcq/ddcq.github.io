'use client'
import cx from '../utils/classnames'
import Card from '../components/Card'
import Section from '../components/Section'
import { useReveal } from '../hooks/useReveal'

const skillCategories = [
  {
    title: 'Frontend Engineering',
    description: 'Applications modernes, interfaces réactives.',
    techs: ['React', 'Redux', 'Angular', 'TypeScript', 'Next.js', 'JavaScript', 'HTML5 / CSS3', 'Tailwind CSS', 'Material‑UI'],
  },
  {
    title: 'Backend',
    description: 'API robustes, systèmes distribués.',
    techs: ['Java', 'Spring', 'Hibernate', 'Node.js', 'Express', 'REST APIs', 'JEE / EJB'],
  },
  {
    title: 'Architecture',
    description: 'Design patterns, scalabilité, legacy.',
    techs: ['Microservices', 'Design Patterns', 'Migration Legacy', 'Performance Optimization', 'API Design', 'Software Architecture'],
  },
  {
    title: 'DevOps',
    description: 'Pipeline, infrastructure, delivery.',
    techs: ['Docker', 'Kubernetes', 'Jenkins', 'Circle‑CI', 'Git', 'Maven / Gradle', 'npm', 'Linux', 'CI / CD'],
  },
  {
    title: 'Creative Technologies',
    description: 'Interactions visuelles, expériences web.',
    techs: ['SVG Animation', 'Canvas', 'WebGL', 'Three.js', 'Creative Coding', 'Data Visualization'],
  },
  {
    title: 'Artificial Intelligence',
    description: 'Agents intelligents, RAG, LLMs.',
    techs: ['LLMs & RAG', 'Prompt Engineering', 'AI Agents', 'Vector Databases', 'LangChain', 'AI Integration'],
  },
]

export default function Skills() {
  return (
    <Section
      id="skills"
      label="COMPÉTENCES"
      title="Engineering Capabilities"
      subtitle="Voici les domaines dans lesquels je travaille."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {skillCategories.map((cat) => (
          <SkillsCard key={cat.title} {...cat} />
        ))}
      </div>
    </Section>
  )
}

function SkillsCard({ title, description, techs }: typeof skillCategories[number]) {
  const { ref, revealed } = useReveal()

  return (
    <Card
      innerRef={ref}
      className={cx(
        'p-6 sm:p-8',
        'reveal reveal-slide-up',
        revealed && 'reveal-visible'
      )}
    >
      <h3 className="text-heading-3 mb-2">{title}</h3>
      <p className="text-body-sm text-text/60 mb-5">{description}</p>
      <div className="flex flex-wrap gap-2">
        {techs.map((tech) => (
          <span key={tech} className="ds-badge">{tech}</span>
        ))}
      </div>
    </Card>
  )
}
