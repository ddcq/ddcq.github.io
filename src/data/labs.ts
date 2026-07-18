export type LabStatus = 'prototype' | 'released' | 'research'

export interface Lab {
  id: string
  title: string
  description: string
  status: LabStatus
  technologies: string[]
  icon?: string
  link?: string
}

export const labs: Lab[] = [
  {
    id: 'headgames',
    title: 'HeadGames',
    description:
      'Deux jeux 3D immersifs exploitant le suivi de tête via webcam (MediaPipe) et rendu Three.js : un jeu de tir arcade et un labyrinthe 3D procédural.',
    status: 'prototype',
    technologies: ['Three.js', 'MediaPipe', 'Vite', 'TypeScript'],
    icon: 'headgames',
    link: 'https://ddcq.github.io/tank-3d/',
  },
  {
    id: 'oracle-asgard',
    title: 'Oracle d\'Asgard',
    description:
      'Jeu mobile multiplateforme inspiré de la mythologie nordique proposant des mini-jeux, un système de cartes à collectionner et des histoires déverrouillables.',
    status: 'released',
    technologies: ['Flutter', 'Android', 'Firebase'],
    icon: 'oracle',
    link: 'https://ddcq.github.io/oracle/',
  },
  {
    id: 'ai-voice-assistant',
    title: 'AI Voice Assistant',
    description:
      'Assistant vocal embarqué basé sur ESP32-S3 combinant reconnaissance vocale, synthèse vocale et intelligence artificielle locale.',
    status: 'research',
    technologies: ['ESP32-S3', 'ESP-IDF', 'Ollama', 'DeepSeek', 'Speech'],
    icon: 'ai-voice',
  },
  {
    id: 'local-ai-workspace',
    title: 'Local AI Workspace',
    description:
      'Exploration d\'agents IA privés capables d\'interagir avec des documents locaux grâce aux LLMs et au RAG.',
    status: 'research',
    technologies: ['LLM', 'RAG', 'Ollama'],
    icon: 'ai-workspace',
  },
  {
    id: 'ai-music',
    title: 'AI Music',
    description:
      'Recherche autour du prompt engineering appliqué à la génération musicale et aux workflows créatifs.',
    status: 'research',
    technologies: ['Prompt Engineering', 'Suno', 'Audio'],
    icon: 'generative-music',
  },
  {
    id: 'interactive-experiences',
    title: 'Interactive Experiences',
    description:
      'Prototypes d\'interfaces interactives mêlant animation, physique, rendu temps réel et expérience utilisateur.',
    status: 'prototype',
    technologies: ['PixiJS', 'Canvas', 'UX', 'Animation'],
    icon: 'interactive-ui',
  },
]
