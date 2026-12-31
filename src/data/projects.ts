
export interface Project {
  slug: string
  img: string
  logo?: string
  society: string
  project: string
  description: string
  path: string
  techs: string[]
  category: string
  role: string
}

export const projects: Project[] = [
  {
    slug: 'lighthouse',
    img: '',
    logo: '/img/lighthouse/logo.svg',
    society: 'Adevinta',
    project: 'Lighthouse',
    description: "Convergence européenne des marketplaces autour de Polaris et de Polaris Connect",
    path: '/lighthouse',
    techs: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Spark', 'Tailwind', 'Go', 'Kafka', 'Kubernetes', 'GitHub Actions', 'Datadog', 'Lighthouse CI'],
    category: 'Marketplace',
    role: 'Développeur web fullstack sénior',
  },
  {
    slug: 'eveniumnet',
    img: 'img/event.jpg',
    society: 'Evenium',
    project: 'Net',
    description: 'Solutions intégrées pour événements présentiels, hybrides et virtuels',
    path: '/eveniumnet',
    techs: ['React 16', 'Redux', 'Node.js', 'Java 7', 'JBoss 6', 'Oracle 11g', 'Material-UI', 'Git', 'Jenkins', 'Circle-CI'],
    category: 'Événementiel',
    role: 'Lead Fullstack Developer',
  },
  {
    slug: 'texaitex',
    img: 'img/expertassurance.jpg',
    society: 'Texa Services',
    project: 'iTex',
    description: "Gestionnaire de sinistres et de prestation d'expertise",
    path: '/texaitex',
    techs: ['AngularJS 1.4', 'Angular 2', 'Node.js', 'Java 7', 'JBoss 6', 'Oracle 11g', 'Electron', 'NoSQL', 'Bootstrap', 'Jasmine'],
    category: 'Assurance',
    role: 'Fullstack Developer',
  },
  {
    slug: 'gedrms',
    img: 'img/coupure.jpg',
    society: 'General Electric',
    project: 'DRMS',
    description: "Gestionnaire d'effacement du réseau électrique",
    path: '/gedrms',
    techs: ['Struts', 'Spring', 'Hibernate', 'Glassfish', 'Oracle', 'PL-SQL', 'EJB', 'Web Services', 'SVN', 'Maven'],
    category: 'Énergie',
    role: 'Technical Coordinator',
  },
  {
    slug: 'caalphee',
    img: 'img/keys.jpg',
    society: 'Crédit Agricole',
    project: 'Alphée',
    description: 'Maintenance application de la plateforme',
    path: '/caalphee',
    techs: ['Java', 'Spring', 'Tomcat', 'SQL Server', 'LDAP', 'MQ Series', 'Bdoc', 'JMX', 'Zabbix'],
    category: 'Fintech',
    role: 'Java Developer',
  },
  {
    slug: 'airfrancedeclic',
    img: 'img/cockpit.jpg',
    society: 'Air France',
    project: 'Declic',
    description: 'Dématérialisation de la documentation aéronautique embarquée',
    path: '/airfrancedeclic',
    techs: ['Java', 'Struts', 'WebSphere', 'Tomcat', 'IMS Connect', 'Derby', 'Ajax', 'JMX', 'Jpedal'],
    category: 'Aéronautique',
    role: 'R&D Engineer',
  },
  {
    slug: 'ncr',
    img: 'img/bande.jpg',
    society: 'NCR',
    project: 'Cegetel',
    description: 'Gestion de sauvegarde sur bande',
    path: '/ncr',
    techs: ['Teradata', 'NetVault 7', 'Batch DOS', 'Unix ksh', 'JCL MVS', 'SQL', 'Genio', 'PPWizzard'],
    category: 'Data & Infrastructure',
    role: 'Database Engineer',
  },
  {
    slug: 'oredis',
    img: 'img/vetements.jpg',
    society: 'Oredis',
    project: 'Oresys',
    description: 'Logiciel de Gestion de Stock',
    path: '/oredis',
    techs: ['Java', 'Struts', 'Tomcat', 'SQL Server 2000', 'VisualAge for Java', 'Qwin'],
    category: 'Retail',
    role: 'Solo Developer',
  },
]
