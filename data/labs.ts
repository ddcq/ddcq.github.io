export type LabStatus = 'active' | 'research' | 'prototype' | 'released'

export interface Lab {
  id: string
  title: string
  description: string
  status: LabStatus
  technologies: string[]
  icon: 'head-tracking' | 'ai-workspace' | 'computer-vision' | 'generative-music' | 'interactive-ui' | 'creative-coding'
  image?: string
  link?: string
}

export const labs: Lab[] = [
  {
    id: 'head-tracking-ski',
    title: 'Head Tracking Ski Engine',
    description:
      'Moteur de télémétrie embarqué exploitant le head tracking pour analyser la posture et la trajectoire en ski alpin. Fusion de données inertielles et vision par ordinateur en temps réel.',
    status: 'active',
    technologies: ['Python', 'OpenCV', 'MediaPipe', 'TensorFlow', 'BLE', 'WebSocket'],
    icon: 'head-tracking',
    link: '#',
  },
  {
    id: 'local-ai-workspace',
    title: 'Local AI Workspace',
    description:
      'Environnement de développement IA entièrement local. Sandbox pour agents autonomes, RAG sur documentation technique, et orchestration de modèles open-source hors ligne.',
    status: 'active',
    technologies: ['Ollama', 'LangChain', 'ChromaDB', 'TypeScript', 'Next.js', 'Docker'],
    icon: 'ai-workspace',
    link: '#',
  },
  {
    id: 'computer-vision-playground',
    title: 'Computer Vision Playground',
    description:
      'Laboratoire d’expérimentation autour de la vision par ordinateur : détection d’objets, segmentation, suivi de mouvement et reconstruction 3D à partir de flux vidéo.',
    status: 'research',
    technologies: ['Python', 'PyTorch', 'YOLO', 'OpenCV', 'Three.js', 'WebGPU'],
    icon: 'computer-vision',
    link: '#',
  },
  {
    id: 'generative-music',
    title: 'Generative Music',
    description:
      'Moteur de composition musicale procédurale utilisant des réseaux de neurones et des algorithmes génératifs. Exploration des espaces latents pour créer des paysages sonores uniques.',
    status: 'prototype',
    technologies: ['Python', 'Magenta', 'SuperCollider', 'WebAudio API', 'React', 'WASM'],
    icon: 'generative-music',
    link: '#',
  },
  {
    id: 'interactive-ui-experiments',
    title: 'Interactive UI Experiments',
    description:
      'Collection de micro-interactions et de composants d’interface exploratoires : gestes, transitions morphing, feedback haptique visuel et navigation spatiale.',
    status: 'prototype',
    technologies: ['React', 'Framer Motion', 'CSS Houdini', 'Canvas', 'GSAP', 'WebGL'],
    icon: 'interactive-ui',
    link: '#',
  },
  {
    id: 'creative-coding',
    title: 'Creative Coding',
    description:
      'Galerie d’œuvres génératives explorant les algorithmes de bruit, systèmes de particules, automates cellulaires et visualisations de données en temps réel.',
    status: 'released',
    technologies: ['TypeScript', 'Canvas API', 'WebGL', 'GLSL', 'p5.js', 'Three.js'],
    icon: 'creative-coding',
    link: '#',
  },
]
