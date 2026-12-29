export type ProjectStatus = 'shipped' | 'live' | 'production' | 'completed' | 'released'

export interface Project {
  slug: string
  img: string
  logo?: string
  society: string
  project: string
  description: string
  path: string
  context: string
  challenge: string
  solution: string
  architecture: string
  techs: string[]
  result: string
  buttons: { label: string; href: string; variant: 'primary' | 'ghost' }[]
  category: string
  role: string
  status: ProjectStatus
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
    context:
      "Lighthouse portait la convergence européenne d'Adevinta. Polaris en était la plateforme produit et technique, bâtie sur le socle Leboncoin, avec Kleinanzeigen comme premier marché pilote.",
    challenge:
      "Les utilisateurs devaient retrouver leurs données et continuer à utiliser Kleinanzeigen pendant la coexistence des deux plateformes : préserver session, identifiants et vérifications, synchroniser comptes, annonces et messages, tout en adaptant langue, thème, catégories et règles antifraude.",
    solution:
      "Livrer le login avant la bascule du site avec le chantier Account réunissant Authentification Leboncoin, la Green Team de Kleinanzeigen et Central Identity. Cartographie des écarts, ateliers et mob programming, pilotage quotidien du trafic, de la latence et des erreurs, puis cohorte KD1 limitée à 50 000 particuliers.",
    architecture:
      "Deux déploiements : Polaris Web (un serveur par marque, build multimarque, configurations thème/langue/fonctionnalités) et Polaris Connect (serveur multimarque avec traduction dépendante de la requête). Coexistence via CIS, API par marque et Kafka pour les échanges bidirectionnels. React/Next.js/TypeScript/Node.js, Spark, Tailwind, Go, Kafka, Kubernetes, GitHub Actions, Ariane, Datadog et Lighthouse CI.",
    techs: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Spark', 'Tailwind', 'Go', 'Kafka', 'Kubernetes', 'GitHub Actions', 'Datadog', 'Lighthouse CI'],
    result:
      "Login Polaris Connect livré sur KA Legacy, cohorte KD1 de 50 000 utilisateurs Kleinanzeigen basculée, puis arrêt de Lighthouse et consigne de retour annoncée le 19 juillet 2024.",
    buttons: [{ label: 'Étude de cas', href: '/lighthouse', variant: 'primary' }],
    category: 'Marketplace',
    role: 'Développeur web fullstack sénior',
    status: 'completed',
  },
  {
    slug: 'eveniumnet',
    img: 'img/event.jpg',
    society: 'Evenium',
    project: 'Net',
    description: 'Solutions intégrées pour événements présentiels, hybrides et virtuels',
    path: '/eveniumnet',
    context:
      "Evenium est un éditeur français de solutions événementielles. Evenium NET est l'outil historique de gestion des inscriptions, des invitations et de la billetterie pour les professionnels de l'événementiel.",
    challenge:
      "L'application reposait sur une stack JSF vieillissante, difficile à maintenir et à faire évoluer. La modernisation devait se faire sans interruption de service pour les centaines d'organisateurs utilisant la plateforme au quotidien.",
    solution:
      "Migration progressive par domaine fonctionnel en commençant par le module critique de billetterie. Adoption d'une architecture microservices avec une API Gateway pour isoler les risques et permettre un déploiement continu.",
    architecture:
      'Frontend React 16 / Redux, backend Node.js pour les nouveaux modules, Java 7 / JBoss 6 legacy en cours de remplacement, Oracle 11g, API REST.',
    techs: ['React 16', 'Redux', 'Node.js', 'Java 7', 'JBoss 6', 'Oracle 11g', 'Material-UI', 'Git', 'Jenkins', 'Circle-CI'],
    result:
      'Application modernisée, performance et expérience utilisateur améliorées. Nouvelle fonctionnalité de réattribution de billets. Pipeline CI/CD mis en place pour accélérer les livraisons.',
    buttons: [
      { label: 'Étude de cas', href: '/eveniumnet', variant: 'primary' },
      { label: 'Evenium.com', href: 'https://evenium.com', variant: 'ghost' },
    ],
    category: 'Événementiel',
    role: 'Lead Fullstack Developer',
    status: 'live',
  },
  {
    slug: 'texaitex',
    img: 'img/expertassurance.jpg',
    society: 'Texa Services',
    project: 'iTex',
    description: "Gestionnaire de sinistres et de prestation d'expertise",
    path: '/texaitex',
    context:
      "Texa Services est un acteur majeur de l'expertise assurance en France. Leurs experts réalisent des milliers de constats chaque année, sur site comme à distance.",
    challenge:
      "Deux fronts : moderniser le logiciel historique iTex (JEE/AngularJS) utilisé par les gestionnaires de sinistres, tout en développant une nouvelle application mobile d'expertise sur site (Texi Mobile) pour remplacer le constat papier.",
    solution:
      "Pour iTex : refactoring progressif avec introduction d'AngularJS et d'API REST. Pour Texi Mobile : greenfield avec Angular 2, Node.js et Electron pour une expérience desktop cross-platform.",
    architecture: 'iTex : AngularJS 1.4, Java 7 / JBoss 6, Oracle 11g. Texi Mobile : Angular 2, Node.js, NoSQL, Electron. Méthode Kanban, déploiement continu.',
    techs: ['AngularJS 1.4', 'Angular 2', 'Node.js', 'Java 7', 'JBoss 6', 'Oracle 11g', 'Electron', 'NoSQL', 'Bootstrap', 'Jasmine'],
    result:
      'Les deux applications livrées dans les délais. iTex modernisé et maintenable. Texi Mobile adopté par les experts terrain, réduisant les délais de traitement des sinistres.',
    buttons: [{ label: 'Étude de cas', href: '/texaitex', variant: 'primary' }],
    category: 'Assurance',
    role: 'Fullstack Developer',
    status: 'completed',
  },
  {
    slug: 'gedrms',
    img: 'img/coupure.jpg',
    society: 'General Electric',
    project: 'DRMS',
    description: "Gestionnaire d'effacement du réseau électrique",
    path: '/gedrms',
    context:
      "GE Energy fournit des solutions de gestion du réseau électrique. Le Demand Response Management System (DRMS) permet aux opérateurs de piloter l'effacement de consommation pour équilibrer le réseau.",
    challenge:
      "Adapter le produit standard développé à Atlanta aux spécificités du marché français (RTE). La solution devait intégrer des calculs complexes d'indicateurs et des échanges bilatéraux avec les clients tout en respectant les normes de fiabilité du secteur énergétique.",
    solution:
      'Coordination technique entre les sites de Paris, Atlanta et Livingston. Intégration de la partie spécifique client dans le produit standard, avec une couche métier enrichie pour le marché français.',
    architecture: 'Struts / Spring / Hibernate / Glassfish, Oracle, Web Services SOAP, EJB. Coordination multi-sites avec HP Quality Center pour la recette.',
    techs: ['Struts', 'Spring', 'Hibernate', 'Glassfish', 'Oracle', 'PL-SQL', 'EJB', 'Web Services', 'SVN', 'Maven'],
    result:
      'Solution livrée et déployée sur les environnements français. Indicateurs de performance validés par RTE. Modèle conceptuel de données livré pour la maintenance future.',
    buttons: [{ label: 'Étude de cas', href: '/gedrms', variant: 'primary' }],
    category: 'Énergie',
    role: 'Technical Coordinator',
    status: 'completed',
  },
  {
    slug: 'caalphee',
    img: 'img/keys.jpg',
    society: 'Crédit Agricole',
    project: 'Alphée',
    description: 'Maintenance application de la plateforme',
    path: '/caalphee',
    context:
      "Le Crédit Agricole fait du GIE Synergie le promoteur de ses applications. Alphée est la plateforme centralisée donnant accès à l'ensemble des outils financiers (simulation de crédits, gestion de portefeuilles, analyse financière).",
    challenge:
      "Une plateforme critique nécessitant à la fois la maintenance évolutive et la résolution d'incidents de production. L'enjeu était d'externaliser les services d'édition et de dématérialisation tout en modernisant l'architecture sans impacter les utilisateurs.",
    solution:
      "Externalisation des services via MQ et Bdoc, optimisation du serveur Tomcat, automatisation des installations, développement d'un module LDAP pour l'authentification unifiée.",
    architecture: 'Java / Spring / Tomcat, SQL Server, LDAP, MQ series, Bdoc pour la dématérialisation, Apache HTTP en frontal.',
    techs: ['Java', 'Spring', 'Tomcat', 'SQL Server', 'LDAP', 'MQ Series', 'Bdoc', 'JMX', 'Zabbix'],
    result:
      "Architecture rationalisée, services d'édition externalisés avec succès. Performance améliorée grâce à l'optimisation du serveur d'application et à la supervision Zabbix/JMX.",
    buttons: [{ label: 'Étude de cas', href: '/caalphee', variant: 'primary' }],
    category: 'Fintech',
    role: 'Java Developer',
    status: 'completed',
  },
  {
    slug: 'airfrancedeclic',
    img: 'img/cockpit.jpg',
    society: 'Air France',
    project: 'Declic',
    description: 'Dématérialisation de la documentation aéronautique embarquée',
    path: '/airfrancedeclic',
    context:
      "À l'arrivée de l'A380, Air France lance un programme de dématérialisation de la documentation embarquée. Les manuels de vol, cartes de navigation et documents réglementaires doivent passer du papier au numérique sur les Electronic Flight Bags (EFB).",
    challenge:
      "Développer une application de consultation sécurisée pour l'ordinateur de bord de l'A380 et des PC portables durcis. La solution devait être certifiée pour une utilisation en vol et s'interfacer avec l'éditeur du visualiseur PDF.",
    solution:
      "Maquette dynamique HTML/CSS/JavaScript pour valider le concept. Développement d'une application Java/Struts avec IMS Connect pour l'accès aux données legacy, et Tomcat pour le serveur applicatif.",
    architecture: 'Java / Struts / WebSphere Studio Application Developer, Tomcat, IMS Connect, Derby pour le stockage embarqué, Jpedal comme visualiseur PDF.',
    techs: ['Java', 'Struts', 'WebSphere', 'Tomcat', 'IMS Connect', 'Derby', 'Ajax', 'JMX', 'Jpedal'],
    result:
      "Solution livrée pour la flotte A380. Guide d'exploitation rédigé. Liaison technique établie avec l'éditeur Jpedal pour l'intégration du visualiseur PDF. Projet précurseur de la transformation numérique d'Air France.",
    buttons: [{ label: 'Étude de cas', href: '/airfrancedeclic', variant: 'primary' }],
    category: 'Aéronautique',
    role: 'R&D Engineer',
    status: 'completed',
  },
  {
    slug: 'ncr',
    img: 'img/bande.jpg',
    society: 'NCR',
    project: 'Cegetel',
    description: 'Gestion de sauvegarde sur bande',
    path: '/ncr',
    context:
      "NCR (ex-AT&T) est un leader des solutions de gestion de données. Le projet Cegetel visait à automatiser les sauvegardes des bases Teradata pour le compte d'opérateurs télécoms. Parallèlement, NCR développait des datamarts marketing et des solutions CRM.",
    challenge:
      'Automatiser entièrement les sauvegardes NetVault sur bande magnétique avec des scripts batch, tout en développant des datamarts utilisateurs et des campagnes marketing basées sur Teradata.',
    solution:
      "Développement d'un outil de scripts batch pour orchestrer les sauvegardes NetVault. Pour le CRM : création de jobs JCL sous MVS et de scripts Unix ksh pour l'alimentation automatisée du datamart Teradata.",
    architecture: 'NetVault 7, Teradata, scripts Batch DOS, scripts Unix ksh, JCL MVS, Genio, PPWizzard pour les rapports.',
    techs: ['Teradata', 'NetVault 7', 'Batch DOS', 'Unix ksh', 'JCL MVS', 'SQL', 'Genio', 'PPWizzard'],
    result: "Automatisation complète des sauvegardes, temps d'arrêt réduits. Datamarts livrés pour les campagnes marketing de la filiale Cegetel.",
    buttons: [{ label: 'Étude de cas', href: '/ncr', variant: 'primary' }],
    category: 'Data & Infrastructure',
    role: 'Database Engineer',
    status: 'completed',
  },
  {
    slug: 'oredis',
    img: 'img/vetements.jpg',
    society: 'Oredis',
    project: 'Oresys',
    description: 'Logiciel de Gestion de Stock',
    path: '/oredis',
    context:
      "Oredis est un grossiste en textiles. La gestion des stocks, des lots, des retours et de l'interfaçage avec la vente en magasin était gérée de manière artisanale, limitant la croissance de l'entreprise.",
    challenge:
      "Concevoir et développer un logiciel de gestion de stock complet (Oresys) en deux versions successives. La V1 devait couvrir le cœur du métier (stocks, lots, retours), la V2 les évolutions et la correction des anomalies. L'enjeu était de remplacer les processus manuels par un système informatisé fiable.",
    solution:
      'Architecture Java/Struts avec Tomcat, base SQL Server 2000 pour le stockage. Interface avec le logiciel de caisse existant. Approche itérative : V1 pour le socle, V2 pour le perfectionnement.',
    architecture: 'Java / Struts / Tomcat, SQL Server 2000, VisualAge for Java, intégration POS avec le logiciel de vente existant.',
    techs: ['Java', 'Struts', 'Tomcat', 'SQL Server 2000', 'VisualAge for Java', 'Qwin'],
    result:
      'Oresys V1 et V2 livrées avec succès. Gestion des stocks en temps réel, création de lots par codes-barres, prise en compte des retours et avoirs. Interfaçage POS opérationnel, automate de préparation de commandes déployé.',
    buttons: [{ label: 'Étude de cas', href: '/oredis', variant: 'primary' }],
    category: 'Retail',
    role: 'Solo Developer',
    status: 'completed',
  },
]
