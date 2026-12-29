import type { CaseStudy } from '@/types/case-study'

export const caseStudies: Record<string, CaseStudy> = {
  lighthouse: {
    slug: 'lighthouse',
    hero: {
      title: 'Lighthouse & Polaris',
      tagline: "La convergence européenne d'Adevinta, de Polaris Connect au pilote Kleinanzeigen",
      role: 'Développeur web fullstack sénior',
      company: 'Adevinta · Leboncoin',
      period: '2023 - 2025',
      image: '',
      logo: '/img/lighthouse/logo.svg',
      context: 'Marketplace',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            <strong>Lighthouse</strong> portait la convergence européenne d&apos;Adevinta. <strong>Polaris</strong> en était la plateforme produit et
            technique, bâtie sur le socle <strong>Leboncoin</strong>, avec <strong>Kleinanzeigen</strong> comme premier marché pilote.
          </p>
          <p>
            La démo de juin 2023 déroulait des parcours acheteur et vendeur complets, de la connexion à la recherche, au dépôt d&apos;annonce, à la messagerie
            et aux transactions. <strong>Polaris Connect</strong> constituait la brique d&apos;authentification : le kick-off visait un compte utilisable sur
            plusieurs marketplaces, sous réserve des règles et conditions locales, et le login du site allemand existant a servi de première livraison.
          </p>
        </>
      ),
      image: { src: '', alt: 'Lighthouse — Le Produit' },
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Les utilisateurs devaient pouvoir retrouver leurs données et continuer à utiliser Kleinanzeigen pendant la coexistence des deux plateformes. Il
            fallait préserver autant que possible la session, les identifiants et les vérifications déjà acquises, et synchroniser les comptes particuliers,
            les annonces et les messages entre les deux systèmes.
          </p>
          <p>
            L&apos;expérience locale et l&apos;exploitation ajoutaient leur propre complexité : adapter la langue, le thème, les catégories et les règles
            antifraude, tester les deux marques, confirmer la capacité sous charge et préparer le support ainsi que les conditions locales.
          </p>
        </>
      ),
      image: { src: '', alt: 'Lighthouse — Le Défi' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            Le chantier <strong>Account</strong> a réuni Authentification Leboncoin, la Green Team de Kleinanzeigen et Central Identity. La priorité était de
            livrer le login avant la bascule du site : cartographier les écarts de login et d&apos;inscription, puis arbitrer les évolutions avec les équipes
            produit et techniques. Le dépôt dynamique et la messagerie ont suivi leurs propres chantiers.
          </p>
          <p>
            Le changement a été mis sous contrôle par des ateliers techniques, du mob programming et des points hebdomadaires, puis par un pilotage quotidien
            du trafic, de la latence et des erreurs. Le login Polaris Connect a été lancé sur KA Legacy en octobre 2023, d&apos;après la candidature de
            l&apos;équipe.
          </p>
          <p>
            Le périmètre a évolué entre les prévisions : le bilan de juillet confirme une cohorte <strong>KD1 de 50 000 utilisateurs Kleinanzeigen</strong>.
            Alpha et KD0 avaient d&apos;abord servi à tester l&apos;expérience en production avec des collaborateurs, puis à valider la synchronisation des
            données des particuliers et la capacité à rediriger le trafic. Le 29 avril 2024 était la date annoncée pour KD1, après deux points de
            validation, avec une évaluation métier envisagée sur 200 000 utilisateurs avant une éventuelle ouverture plus large.
          </p>
        </>
      ),
      image: { src: '', alt: 'Lighthouse — Notre Approche' },
    },
    architecture: {
      description:
        "La topologie web documentée à l'automne 2024 distinguait l'application de marketplace et le frontal de connexion. Polaris Web reposait sur un serveur par marque, avec un build multimarque et des configurations par marque pour les thèmes, langues et fonctionnalités. Polaris Connect était un serveur multimarque dont le contexte de traduction dépendait de la requête, ce qui excluait une fonction globale de traduction partagée entre marques. La coexistence reposait sur des échanges dans les deux sens : CIS permettait à des services KA d'appeler des services LBC pour migrer les données, et le plan prévoyait de répercuter vers KA les changements importants, comme l'e-mail et le mot de passe. Côté métier, les options de visibilité prévoyaient une API par marque et une publication Kafka pour la synchronisation retour ; paiement documentait la création d'un compte Adyen et d'un portefeuille.",
      techs: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Spark', 'Tailwind', 'Go', 'Kafka', 'Kubernetes', 'GitHub Actions', 'Ariane', 'Datadog', 'Lighthouse CI'],
      image: { src: '', alt: 'Lighthouse — Architecture' },
    },
    highlights: [
      {
        emoji: '🔐',
        title: 'Polaris Connect avant KD1',
        description:
          "Le dossier de candidature rapporte ≈ 400 000 connexions KA par jour via Polaris Connect et ≈ 70 000 utilisateurs soumis à un challenge 2FA par e-mail ou SMS, ainsi qu'environ 10 000 utilisateurs bloqués selon ThreatMetrix. Ces ordres de grandeur décrivent le login KA Legacy et ne mesurent pas la cohorte KD1.",
      },
      {
        emoji: '🖥️',
        title: 'Le web Authent multimarque',
        description:
          "Migration serveur, traduction et theming ont rejoint les parcours quotidiens de connexion et de gestion du compte. Le plan Account demandait de traduire le web et les e-mails, de migrer les écrans vers Spark et d'éliminer les fallbacks leboncoin pour KA ; le suivi de novembre indique que « Connexion et sécurité » avait été migré.",
      },
      {
        emoji: '🧪',
        title: 'Validation avec la Green Team',
        description:
          "Les dailies documentent des contrôles sur le reset mot de passe, les traductions 2FA, l'envoi des e-mails et la latence. L'équipe a baissé puis remonté le trafic selon les signaux observés.",
      },
      {
        emoji: '👥',
        title: 'KD1 limité à 50 000 particuliers',
        description:
          "La cohorte KD1 a finalement été limitée à 50 000 utilisateurs Kleinanzeigen. Après Alpha et KD0, le plan prévoyait une évaluation métier sur 200 000 utilisateurs avant une éventuelle ouverture plus large.",
      },
      {
        emoji: '↩️',
        title: 'Retour de cohorte en juillet 2024',
        description:
          "Le 19 juillet, l'arrêt de Lighthouse s'accompagne d'une consigne de retour pour les 50 000 utilisateurs passés sur Polaris pendant KD1. La consigne conserve les travaux de marque et de localisation ; en 2025, Delorean vise l'autonomie des marketplaces et Liberty, l'outil d'A/B testing publicitaire venu de KA, est repris par Leboncoin sous le nom Libertix.",
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            <strong>Prévoir la réversibilité dès le premier pilote.</strong> Le login sur KA Legacy a permis de tester l&apos;authentification à grande échelle
            avant la bascule de l&apos;ensemble du parcours ; des paliers de trafic donnent le temps d&apos;observer et de corriger.
          </p>
          <p>
            La présence de composants hérités a contribué au report de KD1 : une validation doit couvrir la marque de bout en bout — thème, erreurs
            traduites, e-mails et dépendances serveur. Le double fonctionnement implique aussi de définir les données à répliquer, la direction des échanges
            et les conditions du retour avant l&apos;ouverture à de vrais utilisateurs.
          </p>
          <p>
            Les archives établissent le déploiement du login sur KA Legacy, la bascule d&apos;une cohorte de 50 000 utilisateurs pendant KD1 et la décision de
            retour annoncée en juillet 2024. La date effective du retour complet, les résultats métier de la cohorte et les objectifs éventuellement atteints
            par les jalons suivants restent à confirmer : le dossier central de synthèse et le deck de rollback renvoient un accès refusé. Confluence, Jira,
            Drive, Slack et Gmail ont été consultés ; GitHub Enterprise a refusé la lecture directe, et les références aux PR proviennent des liens et
            descriptions conservés dans Slack.
          </p>
        </>
      ),
      image: { src: '', alt: 'Lighthouse — Leçons Apprises' },
    },
    next: { title: 'Evenium Net', slug: 'eveniumnet', image: '/img/ev/a.webp' },
  },

  eveniumnet: {
    slug: 'eveniumnet',
    hero: {
      title: 'Evenium Net',
      tagline: "Gestionnaire d'invitation et d'inscription des participants",
      role: 'Lead Fullstack Developer',
      company: 'Evenium',
      period: "Juin 2017 - Aujourd'hui",
      image: '/img/ev/a.webp',
      context: 'Événementiel',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            Evenium NET est l'outil historique de gestion des inscriptions et des invitations aux événements professionnels. Il permet aux organisateurs de
            créer des billetteries personnalisées, de gérer les participants, et d'intégrer l'ensemble du parcours dans leur site web ou CRM.
          </p>
          <p>
            Faisant partie de la suite Evenium, l'outil couvre les événements présentiels, hybrides et virtuels, avec des fonctionnalités allant de la
            billetterie personnalisable aux webinaires interactifs. Des centaines d'organisateurs l'utilisent quotidiennement pour gérer leurs événements.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            L'application reposait sur une stack JSF vieillissante, devenue difficile à maintenir et à faire évoluer. La frustration des équipes de
            développement face à la dette technique accumulée freinait l'innovation.
          </p>
          <p>
            Le défi était de moderniser l'ensemble de l'application sans interruption de service pour les centaines d'organisateurs qui dépendaent de la
            plateforme au quotidien. Une migration big bang n'était pas envisageable.
          </p>
        </>
      ),
      image: { src: '/img/ev/b.webp' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            Nous avons adopté une stratégie de migration progressive par domaine fonctionnel. Le module de billetterie, le plus critique et le plus complexe, a
            été le premier à être réécrit en Node.js et React 16 avec Redux.
          </p>
          <p>
            Une architecture microservices a été mise en place avec une API Gateway pour isoler les risques et permettre un déploiement continu. Chaque domaine
            fonctionnel était migré indépendamment, validé en production, puis le suivant était entamé.
          </p>
          <p>
            Cette approche nous a permis de délivrer de la valeur en continu tout en maîtrisant les risques. La nouvelle fonctionnalité de réattribution de
            billets — impossible avec l'ancienne architecture — a pu être livrée rapidement grâce à la flexibilité de la nouvelle stack.
          </p>
        </>
      ),
      image: { src: '/img/ev/c.webp' },
    },
    architecture: {
      description:
        'Architecture microservices progressive. Frontend React 16 / Redux, backend Node.js pour les nouveaux modules, Java 7 / JBoss 6 legacy en cours de remplacement. API REST pour la communication entre services, Oracle 11g pour la persistance. Pipeline CI/CD avec Jenkins et Circle-CI pour les déploiements continus.',
      techs: ['React 16', 'Redux', 'Node.js', 'Java 7', 'JBoss 6', 'Oracle 11g', 'Material-UI', 'Git', 'Jenkins', 'Circle-CI'],
      image: { src: '/img/ev/ev1.webp' },
    },
    highlights: [
      {
        emoji: '🔄',
        title: 'Migration Progressive',
        description: "Modernisation de l'application sans interruption de service grâce à une migration par domaine fonctionnel, de JSF vers Node/React.",
      },
      {
        emoji: '🎫',
        title: 'Billetterie Modernisée',
        description: 'Le module critique de billetterie a été entièrement réécrit, améliorant performance et expérience utilisateur.',
      },
      {
        emoji: '🆕',
        title: 'Nouvelle Fonctionnalité',
        description:
          "La réattribution de billets, impossible avec l'ancienne architecture, a été livrée rapidement grâce à la flexibilité de la nouvelle stack.",
      },
      {
        emoji: '📦',
        title: 'Mise à Jour en Masse',
        description:
          'Les organisateurs peuvent désormais mettre à jour les informations des participants en masse, simplifiant la gestion des grands événements.',
      },
      {
        emoji: '⚡',
        title: 'Pipeline CI/CD',
        description: "Mise en place d'un pipeline d'intégration et de déploiement continus pour accélérer les livraisons et réduire les risques.",
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            La migration progressive par domaine fonctionnel s'est révélée être la bonne stratégie. Elle a permis de maintenir le service en production tout en
            modernisant l'application, et a donné confiance à l'équipe pour continuer la migration des modules restants.
          </p>
          <p>
            L'investissement dans une API Gateway dès le début a grandement simplifié la coexistence entre l'ancien et le nouveau système, permettant aux deux
            de fonctionner en parallèle pendant la transition.
          </p>
        </>
      ),
    },
    next: { title: 'Texa iTex', slug: 'texaitex', image: '/img/expertassurance.jpg' },
  },

  texaitex: {
    slug: 'texaitex',
    hero: {
      title: 'iTex & Texi Mobile',
      tagline: "Gestionnaire de sinistres et d'expertise assurance",
      role: 'Fullstack Developer / Technical Leader',
      company: 'Texa Services',
      period: 'Janvier 2014 - Juin 2017',
      image: '/img/expertassurance.jpg',
      context: 'Assurance',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            Texa Services est un acteur majeur de l'expertise assurance en France. Leurs experts réalisent des milliers de constats chaque année. Deux
            applications cohabitent : iTex, le logiciel historique de gestion des sinistres pour les gestionnaires en agence, et Texi Mobile, la nouvelle
            application mobile d'expertise sur site.
          </p>
          <p>
            iTex permet aux gestionnaires de suivre et traiter les dossiers de sinistres, tandis que Texi Mobile équipe les experts terrain pour réaliser leurs
            constats directement sur tablette, remplaçant le traditionnel constat papier.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Le projet se décomposait en deux fronts bien distincts. D'un côté, iTex, construit sur une stack JEE avec un frontend AngularJS vieillissant,
            nécessitait une modernisation en profondeur pour rester maintenable.
          </p>
          <p>
            De l'autre côté, Texi Mobile était un greenfield : il fallait créer une application d'expertise sur site moderne, capable de fonctionner hors-ligne,
            et assez intuitive pour être adoptée par des experts terrain peu familiers avec les outils numériques. L'enjeu était de remplacer le constat papier
            sans perdre en flexibilité.
          </p>
        </>
      ),
      image: { src: '/img/te/a.webp' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            Pour iTex, nous avons opté pour un refactoring progressif : introduction d'AngularJS couplé à des API REST pour découpler progressivement le
            frontend du backend JEE. Cette approche permettait de moderniser sans réécrire l'ensemble du socle.
          </p>
          <p>
            Pour Texi Mobile, nous avons fait le choix d'une architecture moderne : Angular 2 pour le frontend, Node.js en backend, et Electron pour offrir une
            expérience desktop cross-platform. L'application embarque une base NoSQL locale pour le fonctionnement hors-ligne, avec synchronisation automatique
            une fois la connectivité rétablie.
          </p>
          <p>
            L'équipe fonctionnait en Kanban, avec des dojos réguliers pour monter en compétence sur les nouvelles technologies. En tant que Technical Leader,
            j'assurais la revue de code, la gestion de la dette technique, et l'intégration des nouveaux arrivants.
          </p>
        </>
      ),
      image: { src: '/img/te/b.webp' },
    },
    architecture: {
      description:
        'Deux architectures distinctes. iTex : AngularJS 1.4, Java 7 / JBoss 6, Oracle 11g avec Case 360. Texi Mobile : Angular 2, Node.js, base NoSQL embarquée, Electron pour le déploiement desktop cross-platform. Tests unitaires avec Jasmine, tests fonctionnels avec Fitnesse. Méthodologie Kanban avec déploiement continu.',
      techs: ['AngularJS 1.4', 'Angular 2', 'Node.js', 'Java 7', 'JBoss 6', 'Oracle 11g', 'Electron', 'NoSQL', 'Bootstrap', 'Jasmine', 'Fitnesse'],
      image: { src: '/img/te/c.webp' },
    },
    highlights: [
      {
        emoji: '📱',
        title: 'Double Delivery',
        description: 'Deux applications livrées dans les délais : iTex modernisé et maintenable, Texi Mobile entièrement nouveau.',
      },
      {
        emoji: '✅',
        title: 'Adoption Terrain',
        description: 'Texi Mobile adopté par les experts terrain, réduisant significativement les délais de traitement des sinistres.',
      },
      {
        emoji: '📋',
        title: 'Constats Dématérialisés',
        description: "Remplacement du constat papier par un flux numérique de bout en bout, de la capture sur site à l'intégration dans le système central.",
      },
      {
        emoji: '🎯',
        title: 'Dojos & Formation',
        description: "Mise en place de dojos réguliers et de programmes de formation pour monter l'équipe en compétence sur Angular 2 et Node.js.",
      },
      {
        emoji: '🔍',
        title: 'Revue de Code Systématique',
        description: 'Processus de revue de code et de gestion de la dette technique maintenu tout au long du projet, garantissant la qualité du code.',
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            Gérer deux projets en parallèle — une modernisation et un greenfield — a nécessité une discipline de gestion du temps et des priorités.
            L'investissement dans la formation continue (dojos, rétrospectives) a porté ses fruits en accélérant la montée en compétence de l'équipe.
          </p>
          <p>
            Le choix d'Electron pour Texi Mobile s'est avéré judicieux : il nous a permis de capitaliser sur les compétences web de l'équipe tout en offrant une
            expérience desktop native aux experts terrain.
          </p>
        </>
      ),
    },
    next: { title: 'GE DRMS', slug: 'gedrms', image: '/img/coupure.jpg' },
  },

  gedrms: {
    slug: 'gedrms',
    hero: {
      title: 'DRMS',
      tagline: "Gestionnaire d'effacement du réseau électrique",
      role: 'Technical Coordinator',
      company: 'General Electric Energy',
      period: 'Juin 2012 - Mars 2013',
      image: '/img/coupure.jpg',
      context: 'Énergie',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            Le Demand Response Management System (DRMS) est une solution de gestion de l'effacement électrique. Il permet aux consommateurs de réduire leur
            consommation en réponse à un signal externe, aidant ainsi à équilibrer la demande et l'offre d'électricité, particulièrement pendant les périodes de
            forte demande.
          </p>
          <p>
            En France, les capacités d'effacement peuvent être mobilisées par des signaux tarifaires ou par des opérateurs indépendants. L'effacement peut être
            industriel (un site réduit sa consommation) ou diffus (plusieurs petits effacements simultanés). En 2021, 30% des réserves rapides étaient fournies
            par l'effacement.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Il s'agissait d'adapter le produit standard développé à Atlanta aux spécificités du marché français et de RTE, le gestionnaire du réseau de
            transport d'électricité. La coordination entre trois sites — Paris, Atlanta et Livingston — ajoutait une couche de complexité organisationnelle.
          </p>
          <p>
            La solution devait intégrer des calculs complexes d'indicateurs de performance et gérer des échanges bilatéraux sécurisés avec les clients, tout en
            respectant les normes de fiabilité drastiques du secteur énergétique.
          </p>
        </>
      ),
      image: { src: '/img/ge/a.jpeg' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            Mon rôle de coordinateur technique entre les trois sites a été crucial. J'ai assuré la liaison entre l'équipe produit d'Atlanta et les équipes
            projet de Paris et Livingston, garantissant que la partie spécifique au client s'intègre correctement dans le produit standard.
          </p>
          <p>
            J'ai développé des Web Services pour les échanges bilatéraux avec les clients, calculé des indicateurs d'analyse via PL-SQL, et fait évoluer
            l'interface graphique (Struts, Spring, Hibernate) pour enrichir la couche métier. La recette était coordonnée via HP Quality Center.
          </p>
        </>
      ),
      image: { src: '/img/ge/b.jpeg' },
    },
    architecture: {
      description:
        'Architecture JEE standard avec Struts / Spring / Hibernate / Glassfish, base Oracle pour la persistance. Web Services SOAP et EJB pour les échanges inter-systèmes. Coordination multi-sites avec SVN pour le versioning, Maven pour le build, et HP Quality Center pour la gestion de la recette. Modèle conceptuel de données modélisé avec Power Designer.',
      techs: ['Struts', 'Spring', 'Hibernate', 'Glassfish', 'Oracle', 'PL-SQL', 'EJB', 'Web Services', 'SVN', 'Maven', 'Power Designer'],
      image: { src: '/img/ge/c.jpeg' },
    },
    highlights: [
      {
        emoji: '🌍',
        title: 'Coordination Multi-Sites',
        description:
          'Coordination technique réussie entre trois sites internationaux (Paris, Atlanta, Livingston) avec des fuseaux horaires et cultures différentes.',
      },
      {
        emoji: '📐',
        title: 'Modèle Conceptuel',
        description: 'Modèle conceptuel de données livré avec Power Designer, assurant la maintenabilité future du système.',
      },
      {
        emoji: '📊',
        title: 'Indicateurs de Performance',
        description: "Calculs d'indicateurs complexes validés par RTE, le gestionnaire du réseau électrique français.",
      },
      {
        emoji: '🔌',
        title: 'Web Services Bilatéraux',
        description: "Mise en place d'échanges sécurisés via Web Services SOAP avec les clients du secteur énergétique.",
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            La coordination internationale a été le plus grand défi — et la plus grande leçon. La communication régulière et les rituels d'équipe synchronisés
            entre les fuseaux horaires étaient essentiels pour maintenir l'alignement.
          </p>
          <p>
            L'approche produit standard + personnalisation client a bien fonctionné, mais elle nécessite une définition claire de la frontière entre ce qui est
            générique et ce qui est spécifique.
          </p>
        </>
      ),
    },
    next: { title: 'Crédit Agricole Alphée', slug: 'caalphee', image: '/img/keys.jpg' },
  },

  caalphee: {
    slug: 'caalphee',
    hero: {
      title: 'Alphée',
      tagline: "Plateforme d'accès unifiée aux applications financières",
      role: 'Java Developer',
      company: 'Crédit Agricole / GIE Synergie',
      period: 'Avril 2007 - Juin 2012',
      image: '/img/keys.jpg',
      context: 'Fintech',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            Alphée est la plateforme logicielle web centralisée du Crédit Agricole, conçue pour faciliter l'accès à l'ensemble des applications financières du
            groupe. Elle offre un point d'entrée unique pour la simulation de crédits, la gestion de portefeuilles de prêts et l'analyse financière.
          </p>
          <p>
            La plateforme permet aux applications financières de communiquer entre elles et de déléguer les besoins transverses comme l'authentification, le
            partage d'informations ou de documents. Alphée est le socle technique sur lequel reposent les outils métier des conseillers financiers.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Une plateforme critique utilisée quotidiennement par des milliers de conseillers nécessitait à la fois une maintenance évolutive et une résolution
            réactive des incidents de production. L'enjeu principal était d'externaliser les services d'édition et de dématérialisation tout en modernisant
            l'architecture sans impact pour les utilisateurs.
          </p>
          <p>
            Parallèlement, un chantier d'urbanisation des applications visait à normaliser l'installation des middlewares (Apache, PHP, Tomcat, Java) sur
            l'ensemble du parc Windows et Linux.
          </p>
        </>
      ),
      image: { src: '/img/ca/travaux.jpeg' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            Nous avons externalisé les services d'édition et de dématérialisation via MQ Series et Bdoc, permettant de découpler ces fonctions critiques du cœur
            de la plateforme. Le serveur d'application Tomcat a été optimisé pour supporter la charge croissante, et nous avons développé un module LDAP pour
            centraliser l'authentification.
          </p>
          <p>
            Pour l'urbanisation, j'ai normalisé les procédures d'installation des middlewares sous Windows (scripts DOS) et Linux (scripts bash), automatisant
            le déploiement et garantissant la reproductibilité des environnements. La supervision a été renforcée avec Zabbix et JMX.
          </p>
        </>
      ),
      image: { src: '/img/ca/labyrinth.jpg' },
    },
    architecture: {
      description:
        "Architecture JEE/Spring avec Tomcat, Apache HTTP en frontal. Base SQL Server pour la persistance, LDAP pour l'authentification unifiée. MQ Series et Bdoc pour l'édition et la dématérialisation. Supervision via Zabbix et JMX. Déploiement automatisé par scripts DOS et bash.",
      techs: ['Java', 'Spring', 'Tomcat', 'SQL Server', 'LDAP', 'MQ Series', 'Bdoc', 'JMX', 'Zabbix', 'Apache HTTP'],
      image: { src: '/img/ca/rack.jpg' },
    },
    highlights: [
      {
        emoji: '🏗️',
        title: 'Architecture Rationalisée',
        description: "Externalisation réussie des services d'édition et de dématérialisation via MQ Series et Bdoc.",
      },
      {
        emoji: '⚡',
        title: 'Performance Améliorée',
        description: 'Optimisation du serveur Tomcat et mise en place de la supervision Zabbix/JMX pour une meilleure performance et fiabilité.',
      },
      {
        emoji: '🔐',
        title: 'Authentification Unifiée',
        description: "Développement d'un module LDAP centralisant l'authentification pour l'ensemble des applications de la plateforme.",
      },
      {
        emoji: '🖥️',
        title: 'Urbanisation Standardisée',
        description: 'Normalisation des installations middleware sur Windows et Linux avec des procédures de déploiement reproductibles.',
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            Travailler sur une plateforme critique pendant cinq ans m'a appris l'importance de la traçabilité et des procédures. Chaque modification, même
            mineure, devait être documentée et testée avant déploiement en production.
          </p>
          <p>
            L'externalisation des services (édition, dématérialisation) via des middlewares spécialisés (Bdoc, MQ) a considérablement réduit la complexité du
            cœur de la plateforme, rendant sa maintenance plus sereine.
          </p>
        </>
      ),
    },
    next: { title: 'Air France Declic', slug: 'airfrancedeclic', image: '/img/cockpit.jpg' },
  },

  airfrancedeclic: {
    slug: 'airfrancedeclic',
    hero: {
      title: 'Declic',
      tagline: 'Dématérialisation de la documentation aéronautique embarquée',
      role: 'R&D Engineer',
      company: 'Air France',
      period: 'Septembre 2004 - Mars 2007',
      image: '/img/cockpit.jpg',
      context: 'Aéronautique',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            À l'arrivée de l'A380 et de son ordinateur embarqué, Air France lance un programme de dématérialisation de la documentation embarquée. Les manuels
            de vol, cartes de navigation et documents réglementaires, traditionnellement imprimés, doivent migrer vers des Electronic Flight Bags (EFB).
          </p>
          <p>
            Les EFB sont des dispositifs électroniques qui permettent aux équipages de consulter numériquement tout le contenu nécessaire au vol. Cette
            transition offre des avantages majeurs : réduction du poids (moins de papier = moins de carburant), mise à jour facilitée des documents, et
            accessibilité améliorée pour les équipages.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Développer une application de consultation sécurisée pour l'ordinateur de bord de l'A380 ainsi que pour des PC portables durcis. La solution devait
            être certifiée pour une utilisation en vol, capable de résister aux contraintes du milieu aéronautique.
          </p>
          <p>
            Un autre défi était l'intégration avec Jpedal, l'éditeur du visualiseur PDF, pour lequel j'ai assuré la liaison technique. L'application devait
            également s'interfacer avec les systèmes legacy d'Air France via IMS Connect.
          </p>
        </>
      ),
      image: { src: '/img/af/af2.webp' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            La première étape a été le développement d'une maquette dynamique (HTML/CSS/JavaScript/Applet) pour valider le concept auprès des équipages et de la
            direction. Cette maquette a permis d'affiner les spécifications fonctionnelles avant le développement.
          </p>
          <p>
            L'application finale a été développée en Java avec Struts, déployée sur Tomcat, avec IMS Connect pour l'accès aux données legacy d'Air France et
            Derby comme base embarquée. Le visualiseur PDF Jpedal a été intégré pour la consultation des documents. J'ai rédigé le guide d'exploitation et
            assuré la liaison technique avec l'éditeur Jpedal tout au long du projet.
          </p>
        </>
      ),
      image: { src: '/img/af/af3.webp' },
    },
    architecture: {
      description:
        "Application Java / Struts développée avec WebSphere Studio Application Developer. Serveur Tomcat pour l'exécution, IMS Connect pour l'interfaçage avec les systèmes legacy d'Air France, base Derby pour le stockage embarqué. Jpedal intégré comme visualiseur PDF. Communication Ajax pour les interactions fluides.",
      techs: ['Java', 'Struts', 'WebSphere', 'Tomcat', 'IMS Connect', 'Derby', 'Ajax', 'JMX', 'Jpedal'],
      image: { src: '/img/af/af4.webp' },
    },
    highlights: [
      {
        emoji: '✈️',
        title: 'Projet Précurseur',
        description: "L'un des premiers projets de dématérialisation aéronautique d'Air France, ouvrant la voie à la transformation numérique de la flotte.",
      },
      {
        emoji: '🖥️',
        title: 'Maquette Interactive',
        description: "Développement d'une maquette dynamique pour valider le concept auprès des pilotes avant le développement final.",
      },
      {
        emoji: '🔗',
        title: 'Intégration Legacy',
        description: "Interfaçage réussi avec les systèmes legacy d'Air France via IMS Connect, assurant la continuité des données.",
      },
      {
        emoji: '📄',
        title: 'Visualiseur PDF Embarqué',
        description: "Intégration de Jpedal pour la consultation des documents aéronautiques, avec liaison technique directe avec l'éditeur.",
      },
      {
        emoji: '📝',
        title: 'Documentation Complète',
        description: "Guide d'exploitation et spécifications fonctionnelles livrés, assurant la maintenabilité et l'exploitabilité de la solution.",
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            Travailler dans le milieu aéronautique m'a appris la rigueur extrême nécessaire au développement de systèmes critiques. Chaque fonctionnalité devait
            être documentée, testée, et certifiée.
          </p>
          <p>
            La maquette dynamique s'est avérée être un investissement rentable : elle a permis de valider les choix ergonomiques avec les utilisateurs finaux
            (les pilotes) avant d'engager le développement, évitant des allers-retours coûteux.
          </p>
        </>
      ),
    },
    next: { title: 'Cegetel & Datamarts', slug: 'ncr', image: '/img/bande.jpg' },
  },

  ncr: {
    slug: 'ncr',
    hero: {
      title: 'Cegetel, CCF & Champion',
      tagline: 'Gestion de sauvegarde, datamarts et CRM',
      role: 'Database Engineer',
      company: 'NCR (ex-AT&T)',
      period: 'Octobre 2003 - Septembre 2004',
      image: '/img/bande.jpg',
      context: 'Data & Infrastructure',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            NCR est un leader des solutions de gestion de données. Pendant cette mission, j'ai travaillé sur trois projets distincts : l'automatisation des
            sauvegardes Teradata avec NetVault pour Cegetel, le développement d'un datamart utilisateur pour CCF, et la gestion de campagnes marketing CRM pour
            Champion.
          </p>
          <p>
            Chaque projet répondait à un besoin spécifique autour de la donnée : sauvegarde, analyse et marketing. L'élément commun était la maîtrise de
            Teradata et l'automatisation des processus.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Pour Cegetel, il s'agissait d'automatiser entièrement les sauvegardes NetVault sur bande magnétique avec des scripts batch, un environnement où la
            moindre erreur pouvait entraîner une perte de données irrécupérable.
          </p>
          <p>
            Pour CCF et Champion, les défis étaient respectivement de créer un datamart fiable pour l'analyse utilisateur et d'automatiser l'alimentation d'un
            CRM marketing avec des données Teradata, nécessitant une orchestration complexe de jobs JCL sous MVS et de scripts Unix.
          </p>
        </>
      ),
      image: { src: '/img/ncr/a.jpeg' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            J'ai développé un outil de scripts batch pour orchestrer les sauvegardes NetVault, automatisant les tâches de sauvegarde, la gestion de l'espace de
            stockage, la surveillance des opérations, et la notification en cas d'incident.
          </p>
          <p>
            Pour le datamart CCF, j'ai rédigé les spécifications fonctionnelles et développé les requêtes SQL avec Genio. Pour le CRM Champion, j'ai créé des
            scripts Unix ksh pour le chargement automatique des données dans Teradata et des rapports HTML automatisés avec PPWizzard et Rex.
          </p>
        </>
      ),
      image: { src: '/img/ncr/b.jpeg' },
    },
    architecture: {
      description:
        'Environnement Teradata sur MVS avec jobs JCL. Sauvegardes via NetVault 7 orchestrées par scripts Batch DOS. Datamarts alimentés par scripts Unix ksh avec requêtes SQL/Genio. Reporting automatisé avec PPWizzard et Rex en sortie HTML.',
      techs: ['Teradata', 'NetVault 7', 'Batch DOS', 'Unix ksh', 'JCL MVS', 'SQL', 'Genio', 'PPWizzard', 'Rex'],
      image: { src: '/img/ncr/e.jpeg' },
    },
    highlights: [
      {
        emoji: '💾',
        title: 'Sauvegardes Automatisées',
        description: "Automatisation complète des sauvegardes NetVault avec scripts batch, réduisant les risques d'erreur humaine et les temps d'arrêt.",
      },
      {
        emoji: '📊',
        title: 'Datamart Utilisateur',
        description: "Création d'un datamart pour CCF, permettant aux équipes métier d'analyser les données utilisateur de manière autonome.",
      },
      {
        emoji: '🎯',
        title: 'CRM Marketing Automatisé',
        description: "Mise en place de pipelines d'alimentation automatisés pour les campagnes marketing de la filiale Cegetel.",
      },
      {
        emoji: '📈',
        title: 'Reporting Automatique',
        description: 'Génération de rapports HTML automatisés avec PPWizzard et Rex, diffusés aux équipes marketing sans intervention manuelle.',
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            Travailler sur des systèmes de données critiques m'a renforcé l'importance de la redondance et de la validation. Un script de sauvegarde défaillant
            peut avoir des conséquences désastreuses — chaque ligne de code devait être testée.
          </p>
          <p>
            La diversité des technologies (Batch DOS, Unix ksh, JCL MVS, SQL) m'a appris à être agnostique vis-à-vis des outils et à me concentrer sur le
            problème plutôt que sur la technologie.
          </p>
        </>
      ),
    },
    next: { title: 'Oredis Oresys', slug: 'oredis', image: '/img/vetements.jpg' },
  },

  oredis: {
    slug: 'oredis',
    hero: {
      title: 'Oresys',
      tagline: 'Logiciel de gestion de stock pour grossiste textile',
      role: 'Solo Developer & Architect',
      company: 'Oredis',
      period: 'Octobre 2001 - Septembre 2003',
      image: '/img/vetements.jpg',
      context: 'Retail',
    },
    overview: {
      title: 'Le Produit',
      content: (
        <>
          <p>
            Oresys est un logiciel de gestion de stock conçu pour Oredis, un grossiste en textiles. Il couvre l'ensemble de la chaîne logistique : gestion des
            stocks en temps réel, création de lots par codes-barres, gestion des retours et avoirs, et interfaçage avec le logiciel de vente en magasin (POS).
          </p>
          <p>
            Avant Oresys, la gestion des stocks était artisanale, limitant la croissance de l'entreprise. L'informatisation complète de la chaîne
            d'approvisionnement visait à optimiser l'efficacité et augmenter le chiffre d'affaires.
          </p>
        </>
      ),
    },
    challenge: {
      title: 'Le Défi',
      content: (
        <>
          <p>
            Concevoir et développer un logiciel de gestion de stock complet en deux versions successives, avec une petite équipe. La V1 devait couvrir le cœur
            du métier : gestion des stocks, création de lots, retours et avoirs. La V2 devait apporter les évolutions et corrections issues du retour
            d'expérience.
          </p>
          <p>
            L'enjeu principal était de remplacer les processus manuels par un système informatisé fiable tout en assurant l'interfaçage avec le logiciel de
            caisse existant, sans lequel la vente en magasin aurait été paralysée.
          </p>
        </>
      ),
      image: { src: '/img/or/aw.webp' },
    },
    solution: {
      title: 'Notre Approche',
      content: (
        <>
          <p>
            En tant qu'architecte et développeur, j'ai conçu l'ensemble de l'architecture Java/Struts avec Tomcat et SQL Server 2000. L'approche itérative en
            deux versions nous a permis de livrer rapidement un socle fonctionnel (V1), puis de l'enrichir avec le retour des utilisateurs (V2).
          </p>
          <p>
            L'interfaçage avec le logiciel de vente existant a été réalisé via SQL Server 2000, permettant une synchronisation bidirectionnelle des stocks, des
            prix et de la disponibilité des produits entre le magasin et l'entrepôt.
          </p>
        </>
      ),
      image: { src: '/img/or/b.webp' },
    },
    architecture: {
      description:
        "Application Java / Struts avec Tomcat comme serveur d'application. Base de données SQL Server 2000 pour la persistance. Développement avec VisualAge for Java et Qwin. Interfaçage POS avec le logiciel de vente existant via SQL Server. Architecture simple mais robuste, adaptée à une PME.",
      techs: ['Java', 'Struts', 'Tomcat', 'SQL Server 2000', 'VisualAge for Java', 'Qwin'],
      image: { src: '/img/or/c.webp' },
    },
    highlights: [
      {
        emoji: '📦',
        title: 'Gestion en Temps Réel',
        description: 'Surveillance et enregistrement des mouvements de stock en temps réel, permettant une réactivité accrue face aux imprévus.',
      },
      {
        emoji: '🏷️',
        title: 'Lots par Codes-Barres',
        description: "Création et suivi de lots de produits via codes-barres, facilitant l'identification et la traçabilité.",
      },
      { emoji: '🔄', title: 'Retours & Avoirs', description: 'Gestion complète des retours et avoirs, avec mise à jour automatique des niveaux de stock.' },
      {
        emoji: '🛒',
        title: 'Interfaçage POS',
        description: 'Synchronisation bidirectionnelle entre le système de stock et le logiciel de caisse, garantissant la cohérence des données.',
      },
      {
        emoji: '📈',
        title: 'Deux Versions Itératives',
        description: "Livraison en deux versions : V1 pour le socle fonctionnel, V2 pour les évolutions issues du retour d'expérience utilisateur.",
      },
    ],
    lessons: {
      title: 'Leçons Apprises',
      content: (
        <>
          <p>
            Ce projet m'a appris l'importance de l'architecture logicielle pour une PME : une solution trop complexe aurait été impossible à maintenir, une
            solution trop simple n'aurait pas répondu aux besoins. L'équilibre est subtil.
          </p>
          <p>
            L'approche itérative en deux versions a été un choix judicieux. Livrer la V1 rapidement a permis aux utilisateurs de s'approprier l'outil et de
            formuler des retours précis qui ont guidé le développement de la V2.
          </p>
        </>
      ),
    },
    next: { title: 'Lighthouse & Polaris', slug: 'lighthouse', logo: '/img/lighthouse/logo.svg' },
  },
}

export const caseStudySlugs = Object.keys(caseStudies)
