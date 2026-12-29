import { projects } from '@/data/projects'
import { labs } from '@/data/labs'

/* ──────────────────────────────────────────────────────────────
 * SIGNAL — contenu narratif du voyage.
 * Toutes les données factuelles proviennent de src/data/*.
 * ────────────────────────────────────────────────────────────── */

export const identity = {
  name: 'Denis Declercq',
  firstName: 'Denis',
  lastName: 'Declercq',
  role: 'Développeur web fullstack sénior',
  email: 'contact.ddcq@erine.email',
  linkedin: 'http://ca.linkedin.com/in/denis-declercq-bb6b298',
  location: 'Paris, France',
  eyebrow: 'Portfolio immersif — Édition 2026',
  lead: "24 ans à concevoir des systèmes, des interfaces et des expériences numériques. Ici, ils prennent la forme d'un univers à traverser.",
  vision:
    "Chaque ligne de code est un geste. Chaque système, un territoire. Bienvenue dans mon univers.",
  stats: [
    { value: '24+', label: "années d'expérience" },
    { value: '40+', label: 'projets livrés' },
    { value: '15+', label: 'entreprises & équipes' },
    { value: '∞', label: 'curiosité' },
  ],
  quote: 'La technologie prend toute sa valeur quand elle rend le complexe simple.',
  quoteAuthor: 'Denis Declercq',
} as const

export interface ChapterMeta {
  id: string
  index: string
  title: string
  subtitle: string
  accent: string
  accentSoft: string
  /** hauteur de scroll en vh pour le mode immersif */
  scrollVh: number
}

export const chapters: ChapterMeta[] = [
  {
    id: 'awakening',
    index: '01',
    title: 'THE AWAKENING',
    subtitle: 'Le réveil',
    accent: '#46e6ff',
    accentSoft: '#3d6bff',
    scrollVh: 260,
  },
  {
    id: 'creator',
    index: '02',
    title: 'THE CREATOR',
    subtitle: 'Le créateur',
    accent: '#b388ff',
    accentSoft: '#ff4fa3',
    scrollVh: 340,
  },
  {
    id: 'systems',
    index: '03',
    title: 'THE SYSTEMS',
    subtitle: 'Les systèmes',
    accent: '#6f7bff',
    accentSoft: '#ffb454',
    scrollVh: 420,
  },
  {
    id: 'projects',
    index: '04',
    title: 'THE PROJECTS',
    subtitle: "L'archive",
    accent: '#ff4fa3',
    accentSoft: '#46e6ff',
    scrollVh: 960,
  },
  {
    id: 'laboratory',
    index: '05',
    title: 'THE LABORATORY',
    subtitle: 'Le laboratoire',
    accent: '#3ee6c4',
    accentSoft: '#ffc857',
    scrollVh: 600,
  },
  {
    id: 'beyond',
    index: '06',
    title: 'BEYOND',
    subtitle: "L'horizon",
    accent: '#ffc857',
    accentSoft: '#ff5fa2',
    scrollVh: 240,
  },
]

/* ── Chapitre 02 — The Creator ─────────────────────────────── */

export const creator = {
  heading: "Je ne construis pas des pages. J'élabore des systèmes qui donnent vie aux idées.",
  body: "Depuis 24 ans, je conçois des applications et des expériences numériques : de l'aéronautique à la fintech, du retail à l'événementiel, jusqu'aux jeux 3D, à l'IA locale et aux objets embarqués. Mon terrain de jeu : rendre le complexe évident et l'usage mémorable.",
  facts: [
    { k: 'Formation', v: 'Master 2 Génie des logiciels applicatifs — UPMC' },
    { k: 'Terrain', v: 'Aéronautique · Fintech · Énergie · Assurance · Événementiel · Retail' },
    { k: 'Posture', v: 'Ingénieur R&D, lead fullstack, architecte, mentor' },
    { k: 'Base', v: 'Paris, France' },
  ],
  traits: [
    {
      id: 'explorer',
      index: '01',
      name: 'Explorer',
      verb: 'Découvrir',
      text: "J'explore les technologies qui ouvrent de nouvelles façons d'interagir, de créer et d'apprendre.",
      accent: '#46e6ff',
    },
    {
      id: 'builder',
      index: '02',
      name: 'Builder',
      verb: 'Construire',
      text: "Des applications métier aux assistants IA, des jeux aux objets embarqués, je transforme les idées en produits fiables.",
      accent: '#ff6bb5',
    },
    {
      id: 'improver',
      index: '03',
      name: 'Improver',
      verb: 'Affiner',
      text: "Chaque projet est l'occasion d'apprendre, de simplifier une architecture ou d'améliorer l'expérience.",
      accent: '#ffc857',
    },
  ],
  timeline: [
    { year: '2001', label: 'Oredis · Oresys', note: 'Premier logiciel complet, en solo' },
    { year: '2003', label: 'NCR · Cegetel', note: 'Data engineering & automatisation' },
    { year: '2004', label: 'Air France · Declic', note: 'R&D aéronautique embarquée' },
    { year: '2007', label: 'Crédit Agricole · Alphée', note: 'Java / Spring, plateforme financière' },
    { year: '2012', label: 'General Electric · DRMS', note: 'Pilotage du réseau électrique' },
    { year: '2014', label: 'Texa · iTex & Texi Mobile', note: 'Assurance & mobile' },
    { year: '2017', label: 'Evenium · Net', note: 'Lead fullstack, modernisation' },
    { year: '2020', label: 'Leboncoin · Adevinta', note: 'Webperf, accessibilité, produit' },
    { year: '2026', label: 'Laboratoire personnel', note: 'IA locale, ESP32-S3, 3D temps réel' },
  ],
} as const

/* ── Chapitre 03 — The Systems ─────────────────────────────── */

export interface SystemCluster {
  id: string
  index: string
  code: string
  name: string
  tagline: string
  description: string
  accent: string
  techs: string[]
}

export const systemClusters: SystemCluster[] = [
  {
    id: 'frontend',
    index: '01',
    code: 'SYS-01 // INTERFACE',
    name: 'Frontend',
    tagline: 'Des interfaces qui se ressentent avant de se comprendre.',
    description:
      "Performantes, accessibles et vivantes : du produit métier à grande échelle jusqu'aux expériences 3D temps réel.",
    accent: '#46e6ff',
    techs: ['React', 'Angular', 'TypeScript', 'Next.js', 'Redux', 'Three.js', 'PixiJS', 'Canvas', 'Tailwind', 'Material-UI'],
  },
  {
    id: 'backend',
    index: '02',
    code: 'SYS-02 // MOTEUR',
    name: 'Backend',
    tagline: 'Des architectures robustes qui absorbent la dette sans casser le service.',
    description:
      'Modernisation progressive, microservices, API et intégration legacy : faire évoluer des systèmes critiques en production.',
    accent: '#8a6cff',
    techs: ['Node.js', 'Java', 'Spring', 'Struts', 'JBoss', 'Tomcat', 'REST', 'SOAP', 'EJB', 'Microservices'],
  },
  {
    id: 'data',
    index: '03',
    code: 'SYS-03 // MÉMOIRE',
    name: 'Data',
    tagline: 'La donnée comme socle : stocker, relier, transformer, restituer.',
    description:
      "Bases relationnelles, entrepôts, flux et dématérialisation — la mémoire du système et la vérité du métier.",
    accent: '#ffb454',
    techs: ['Oracle', 'SQL Server', 'Teradata', 'PL-SQL', 'NoSQL', 'MQ Series', 'LDAP', 'IMS Connect', 'JCL', 'Unix ksh'],
  },
  {
    id: 'devops',
    index: '04',
    code: 'SYS-04 // ORBITE',
    name: 'DevOps & Craft',
    tagline: 'Livrer vite, proprement, ensemble — et mesurer ce qui compte.',
    description:
      'Pipelines CI/CD, supervision, méthodes agiles et qualité web : l’artisanat qui fait tenir l’ensemble dans le temps.',
    accent: '#ff5fa2',
    techs: ['Jenkins', 'CircleCI', 'Git', 'Maven', 'JMX', 'Zabbix', 'Scrum', 'Kanban', 'RGAA', 'Webperf'],
  },
  {
    id: 'emerging',
    index: '05',
    code: 'SYS-05 // SIGNAL',
    name: 'Émergent',
    tagline: 'Le terrain de jeu : IA locale, objets connectés, jeux et spatial computing.',
    description:
      "Des explorations personnelles qui nourrissent la pratique professionnelle : embarqué, IA privée, rendu temps réel et interactions nouvelles.",
    accent: '#ff7a59',
    techs: ['Three.js', 'MediaPipe', 'Flutter', 'Firebase', 'ESP32-S3', 'ESP-IDF', 'Ollama', 'DeepSeek', 'RAG', 'Prompt Engineering'],
  },
]

/* ── Chapitre 04 — The Projects ────────────────────────────── */

export type ArtifactKind = 'beam' | 'nexus' | 'prism' | 'grid' | 'vault' | 'delta' | 'archive' | 'loom'

export interface ProjectExhibit {
  slug: string
  index: string
  society: string
  project: string
  title: string
  description: string
  result: string
  period: string
  role: string
  category: string
  techs: string[]
  path: string
  image: string
  logo?: string
  codename: string
  tagline: string
  accent: string
  accent2: string
  artifact: ArtifactKind
}

const projectMeta: Record<
  string,
  { codename: string; tagline: string; accent: string; accent2: string; artifact: ArtifactKind; period: string; result: string }
> = {
  lighthouse: {
    codename: 'Le Phare',
    tagline: "La convergence européenne d'Adevinta, de Polaris Connect au pilote Kleinanzeigen.",
    accent: '#a678ff',
    accent2: '#ffd98a',
    artifact: 'beam',
    period: '2023 — 2025',
    result: 'Login Polaris Connect livré sur KA Legacy, cohorte KD1 de 50 000 utilisateurs basculée, puis consigne de retour annoncée le 19 juillet 2024.',
  },
  eveniumnet: {
    codename: 'Le Nexus',
    tagline: "L'événement comme système vivant.",
    accent: '#ff4fa3',
    accent2: '#46e6ff',
    artifact: 'nexus',
    period: 'Juin 2017 — Aujourd’hui',
    result: 'Migration progressive sans interruption de service, billetterie modernisée et pipeline CI/CD industrialisé.',
  },
  texaitex: {
    codename: 'Le Bouclier',
    tagline: 'Deux fronts, une même exigence.',
    accent: '#ff9a3d',
    accent2: '#ffd166',
    artifact: 'prism',
    period: 'Janvier 2014 — Juin 2017',
    result: 'iTex modernisé et Texi Mobile adopté par les experts terrain, réduisant les délais de traitement des sinistres.',
  },
  gedrms: {
    codename: 'La Grille',
    tagline: "L'énergie du réseau, maîtrisée.",
    accent: '#46d8ff',
    accent2: '#ff8a3c',
    artifact: 'grid',
    period: 'Juin 2012 — Mars 2013',
    result: 'Solution déployée sur les environnements français, indicateurs de performance validés par RTE.',
  },
  caalphee: {
    codename: 'Le Coffre',
    tagline: 'Un accès unifié, une architecture rationalisée.',
    accent: '#ffd166',
    accent2: '#3ee6c4',
    artifact: 'vault',
    period: 'Avril 2007 — Juin 2012',
    result: 'Services d’édition externalisés, performance améliorée et supervision Zabbix/JMX mise en place.',
  },
  airfrancedeclic: {
    codename: "L'Envol",
    tagline: "La documentation embarque à bord de l'A380.",
    accent: '#62b8ff',
    accent2: '#ff6b5e',
    artifact: 'delta',
    period: 'Septembre 2004 — Mars 2007',
    result: 'Solution livrée pour la flotte A380 et liaison technique établie avec l’éditeur du visualiseur PDF.',
  },
  ncr: {
    codename: 'Les Archives',
    tagline: 'Automatiser la mémoire des données.',
    accent: '#9b7bff',
    accent2: '#46e6ff',
    artifact: 'archive',
    period: 'Octobre 2003 — Septembre 2004',
    result: 'Sauvegardes entièrement automatisées, temps d’arrêt réduits et datamarts livrés pour les campagnes marketing.',
  },
  oredis: {
    codename: 'Le Métier',
    tagline: 'Tisser la donnée, du stock au magasin.',
    accent: '#3ee6c4',
    accent2: '#ffb454',
    artifact: 'loom',
    period: 'Octobre 2001 — Septembre 2003',
    result: 'Oresys V1 et V2 livrées : stocks en temps réel, lots par codes-barres et interfaçage caisse opérationnel.',
  },
}

export const projectExhibits: ProjectExhibit[] = projects.map((p, i) => {
  const meta = projectMeta[p.slug]
  return {
    slug: p.slug,
    index: String(i + 1).padStart(2, '0'),
    society: p.society,
    project: p.project,
    title: p.slug === 'lighthouse' ? 'Lighthouse & Polaris' : p.project === 'Net' ? 'Evenium Net' : p.project === 'DRMS' ? 'GE DRMS' : p.project === 'Alphée' ? 'Crédit Agricole Alphée' : p.project === 'Declic' ? 'Air France Declic' : p.project === 'Cegetel' ? 'NCR · Cegetel' : p.project === 'Oresys' ? 'Oredis · Oresys' : p.project,
    description: p.description,
    result: meta.result,
    period: meta.period,
    role: p.role,
    category: p.category,
    techs: p.techs,
    path: p.path,
    image: p.img ? (p.img.startsWith('/') ? p.img : `/${p.img}`) : '',
    logo: p.logo ? (p.logo.startsWith('/') ? p.logo : `/${p.logo}`) : undefined,
    codename: meta.codename,
    tagline: meta.tagline,
    accent: meta.accent,
    accent2: meta.accent2,
    artifact: meta.artifact,
  }
})

/* ── Chapitre 05 — The Laboratory ──────────────────────────── */

export type LabArtifactKind = 'runes' | 'tank' | 'board' | 'neural' | 'equalizer' | 'kinetic'

export interface LabExhibit {
  id: string
  index: string
  title: string
  description: string
  status: 'prototype' | 'released' | 'research'
  statusLabel: string
  technologies: string[]
  link?: string
  linkLabel?: string
  previewVideo?: string
  accent: string
  accent2: string
  artifact: LabArtifactKind
  codename: string
  /** côté de l'objet 3D sur desktop */
  side: 'right' | 'left'
}

const labMeta: Record<
  string,
  { accent: string; accent2: string; artifact: LabArtifactKind; codename: string; previewVideo?: string; linkLabel?: string }
> = {
  'oracle-asgard': {
    accent: '#ffc857',
    accent2: '#46e6ff',
    artifact: 'runes',
    codename: 'Artefact mythologique',
    previewVideo: '/video/odin_epic.mp4',
    linkLabel: 'Ouvrir Oracle d’Asgard',
  },
  headgames: {
    accent: '#ff6b5e',
    accent2: '#46e6ff',
    artifact: 'tank',
    codename: 'Arène holographique',
    linkLabel: 'Lancer HeadGames',
  },
  'ai-voice-assistant': {
    accent: '#ff8a3c',
    accent2: '#3ee6c4',
    artifact: 'board',
    codename: 'Module embarqué',
  },
  'local-ai-workspace': {
    accent: '#8a6cff',
    accent2: '#46e6ff',
    artifact: 'neural',
    codename: 'Réseau privé',
  },
  'ai-music': {
    accent: '#ff4fa3',
    accent2: '#ffc857',
    artifact: 'equalizer',
    codename: 'Ondes génératives',
  },
  'interactive-experiences': {
    accent: '#46e6ff',
    accent2: '#ff7a59',
    artifact: 'kinetic',
    codename: 'Sculpture cinétique',
  },
}

const labOrder = [
  'oracle-asgard',
  'headgames',
  'ai-voice-assistant',
  'local-ai-workspace',
  'ai-music',
  'interactive-experiences',
]

const statusLabels: Record<string, string> = {
  prototype: 'Prototype',
  released: 'Déployé',
  research: 'Recherche',
}

export const labExhibits: LabExhibit[] = labOrder
  .map((id) => labs.find((l) => l.id === id))
  .filter((l): l is NonNullable<typeof l> => Boolean(l))
  .map((l, i) => {
    const meta = labMeta[l.id]
    return {
      id: l.id,
      index: String(i + 1).padStart(2, '0'),
      title: l.title,
      description: l.description,
      status: l.status,
      statusLabel: statusLabels[l.status] ?? l.status,
      technologies: l.technologies,
      link: l.link,
      linkLabel: meta.linkLabel,
      previewVideo: meta.previewVideo,
      accent: meta.accent,
      accent2: meta.accent2,
      artifact: meta.artifact,
      codename: meta.codename,
      side: i % 2 === 0 ? 'right' : 'left',
    }
  })

/* ── Chapitre 06 — Beyond ──────────────────────────────────── */

export const beyond = {
  heading: "L'exploration ne s'arrête jamais.",
  body: "Un projet, une idée, une équipe à rejoindre ? Le signal reste ouvert. Écrivons la suite du voyage.",
  cta: 'Transmettre un signal',
  ctaMailto: `mailto:${identity.email}?subject=Signal%20re%C3%A7u%20%E2%80%94%20Parlons%20d%27un%20projet`,
  links: [
    { label: 'LinkedIn', href: identity.linkedin, external: true },
    { label: 'GitHub', href: 'https://github.com/ddcq', external: true },
    { label: 'Oracle d’Asgard', href: 'https://ddcq.github.io/oracle/', external: true },
    { label: 'HeadGames', href: 'https://ddcq.github.io/tank-3d/', external: true },
  ],
  caseStudies: [
    { label: 'Lighthouse & Polaris', slug: 'lighthouse' },
    { label: 'Evenium Net', slug: 'eveniumnet' },
    { label: 'Texa iTex', slug: 'texaitex' },
    { label: 'GE DRMS', slug: 'gedrms' },
    { label: 'Crédit Agricole Alphée', slug: 'caalphee' },
    { label: 'Air France Declic', slug: 'airfrancedeclic' },
    { label: 'NCR · Cegetel', slug: 'ncr' },
    { label: 'Oredis · Oresys', slug: 'oredis' },
  ],
} as const
