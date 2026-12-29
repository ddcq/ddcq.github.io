# DESIGN BRIEF — « SIGNAL » : voyage immersif dans l'univers de Denis Declercq

> Statut : Phases A → F terminées — expérience livrée et vérifiée (build statique OK).
> Dernière mise à jour : 2026-12-28

## 1. Intention

Transformer le portfolio en **traversée cinématographique d'un univers numérique**.
Le visiteur n'ouvre pas une page : il pénètre dans un espace, déclenche un réveil, traverse
des architectures, explore des systèmes vivants, s'approche d'artefacts, puis atteint un
horizon. Le scroll est le travelling ; la caméra, la lumière et les objets 3D racontent
l'histoire autant que le texte.

- **Nom de l'expérience** : `SIGNAL`
- **Promesse** : « 24 ans à construire des systèmes. Un voyage pour les traverser. »
- **Public** : recruteurs tech, clients, pairs développeurs, curieux.
- **Contrainte de vérité** : le contenu (identité, projets, labs, entreprises, formation)
  provient strictement des données existantes du dépôt. Aucune expérience inventée.

### Ce que l'on rejette
- Le portfolio « carte + dégradé + reveal au scroll ».
- Le dashboard cyberpunk (vert acide, monospace partout, grilles décoratives).
- Les animations qui masquent le contenu ou confisquent la navigation.
- Les placeholders silencieux : tout élément non réalisable proprement est documenté
  dans `ASSET_REQUIREMENTS.md`.

### Ce que l'on recherche
- Un **monde continu** : un seul canvas WebGL persistant, une caméra qui voyage, un
  ciel nébuleux qui change de température, des portails de transition.
- De la **matière** : métal brossé, verre holographique, plasma, poussière lumineuse.
- Une **palette riche et maîtrisée** : nuit profonde + cyan électrique, cobalt, violet,
  magenta, or solaire et orange énergétique. Jamais de noir plat.
- Une **typographie expressive** : `Unbounded` (display monumental), `Space Grotesk`
  (lecture), `JetBrains Mono` (télémétrie HUD uniquement, en petites touches).
- Un **mouvement habité** : inertie de caméra, rémanence du curseur, parallaxe,
  transitions cinématiques, mais navigation toujours libre et compréhensible.

## 2. Références de creative development (Phase A)

Consultées pour dégager des principes, jamais pour copier une identité.

| Référence | Ce qu'on en retient |
|---|---|
| Active Theory | Chorégraphie des transitions, anticipation, rythme entre scènes WebGL. |
| Lusion | Matières tactiles, 3D qui reste lisible et jouable, intégration au layout. |
| Unseen Studio | La typographie comme matériau principal, pacing éditorial. |
| Bruno Simon | Un seul verbe directeur (ici : **traverser**), un monde qui répond. |
| Made in Evolve / Fluid Glass | Continuité d'un espace à l'autre, transitions fluides. |
| Sleep Well Creative (Awwwards SOTD 2026) | Narration 3D séquencée par le scroll, un idée par écran. |
| Apple / Cartier (sites produit) | Un scroll = une idée ; révélation progressive d'un objet. |
| Igloo Inc / Aristide Benoist | Retenue du HUD, craft du détail, motion qui sert le propos. |

## 3. Storyboard des chapitres

Structure : **6 chapitres**, chacun = une section haute (260 → 840 vh) contenant une
scène sticky plein viewport. Le progrès de scroll global `p ∈ [0, 6]` pilote la caméra 3D
(avec lissage/inertie), le ciel, les lumières et les overlays DOM (GSAP ScrollTrigger).

| # | Chapitre | Scroll | Beats DOM | Scène 3D | Palette |
|---|---|---|---|---|---|
| 01 | **THE AWAKENING** | 260 vh | Hero identité → phrase d'accroche / stats | **Genesis Core** : cœur de plasma facetté, anneaux gyroscopiques mécaniques, 10 monolithes en cercle, plateforme, spirales de particules. La caméra part de loin, s'approche, les lumières s'allument, les monolithes s'élèvent, les anneaux s'alignent en portail et la caméra plonge dedans. | Cyan électrique, cobalt, nuit bleutée, pointe de magenta |
| 02 | **THE CREATOR** | 340 vh | Beat 1 : manifeste + bio → Beat 2 : Explorer / Builder / Improver → Beat 3 : portrait holographique + trajectoire 2001→2026 | **Observatoire du créateur** : sphère-armillaire lumineuse (astrolabe), anneaux de précision, éclats de mémoire en orbite, trois obélisques de verre (Explore, Build, Improve) qui s'éveillent tour à tour, halo monumental derrière la sphère. | Violet, magenta, or chaud, rose poussière |
| 03 | **THE SYSTEMS** | 420 vh | 5 étapes : Frontend → Backend → Data → DevOps & Craft → Émergent (onglets + scroll synchronisés) | **Constellation vivante** : noyau central rayonnant, 5 grappes orbitales de nœuds (planètes + satellites), faisceaux d'énergie animés entre noyau et grappes, poussières en orbite. La grappe active s'illumine, la caméra se recadre dessus. | Cobalt profond + 5 accents : cyan, violet, ambre, magenta, corail |
| 04 | **THE PROJECTS** | 960 vh | 8 fiches : Lighthouse & Polaris, Evenium Net, Texa iTex, GE DRMS, Crédit Agricole Alphée, Air France Declic, NCR Cegetel, Oredis Oresys. Index cliquable 01–08. | **L'Archive** : galerie courbe de 8 alcôves, chacune avec son artefact 3D original, son portail lumineux, ses pylônes et sa lumière : Faisceau du phare (Lighthouse), Nexus (Evenium), Bouclier/Prisme (Texa), Grille/Arc électrique (GE), Coffre-Fort (Crédit Agricole), Delta d'envol (Air France), Plats d'archive (NCR), Métier à tisser (Oredis). La caméra s'arrête sur chaque artefact puis glisse vers le suivant. | Indigo nuit + accent propre à chaque projet |
| 05 | **THE LABORATORY** | 600 vh | 6 expériences : Oracle d'Asgard, HeadGames, AI Voice Assistant, Local AI Workspace, AI Music, Interactive Experiences. Badges de statut, liens réels, aperçu vidéo Oracle. | **Le Laboratoire** : chambre technique aux rails et arceaux lumineux, 6 capsules de confinement en zigzag. Chaque capsule contient un prototype 3D : anneau runique Yggdrasil (Oracle), tank holographique (HeadGames), carte ESP32-S3 à ondes vocales, réseau neuronal (Local AI), anneaux d'égaliseur (AI Music), sculpture cinétique (Interactive). | Bleu profond, teal, accents chauds par capsule |
| 06 | **BEYOND** | 240 vh | Conclusion, CTA contact (mailto), LinkedIn, index des études de cas, retour au départ | **L'Horizon** : portail monumental (anneau métallique + singularité lumineuse tourbillonnante), pylônes d'approche, flux de particules attirées par la porte. La caméra s'approche lentement puis se stabilise. | Or solaire, magma/magenta, halo cyan, nuit cosmique |

### Transitions entre chapitres
Aux frontières de chapitres (fenêtre de ~4,5 % du chapitre de part et d'autre) :
1. la caméra accélère vers l'avant et un léger roulis s'installe ;
2. un tunnel de traînées lumineuses 3D + un flash radial DOM (`--voyage-warp`) culminent ;
3. la zone 3D suivante est activée au pic du flash ; la palette du ciel et de l'UI
   interpole en continu vers celle du chapitre suivant.
Le ciel nébuleux, le champ d'étoiles et la poussière restent présents dans tous les
chapitres : **un seul univers**, plusieurs territoires.

## 4. Mouvements de caméra

- **Rig** : caméra `PerspectiveCamera` (FOV 46–58°), position/lookAt par chapitre,
  interpolation douce (damping exponentiel) entre la cible de scroll et la caméra rendue.
- **Parallaxe curseur** : offset/inclinaison très faibles (≈0.3–0.6 unité max) avec
  lissage, désactivés au tactile et en `prefers-reduced-motion`.
- **Roll** : roulis discret (< 2°) pendant les survols, montée à ~6° dans le warp.
- **Ch.01** : travelling avant en arc (42 → 9.8 unités), léger contre-plongée, plongée
  finale dans le portail.
- **Ch.02** : orbite lente autour de l'armillaire (≈95° d'arc), rayon 14 → 11.5,
  hauteur descendante ; l'objet est décalé à droite sur desktop pour laisser le texte.
- **Ch.03** : orbite large (rayon 25 → 17) ; `lookAt` dérive vers la grappe active.
- **Ch.04** : travelling avec temps d'arrêt : pour chaque projet, la caméra tient ~68 %
  du segment puis glisse en arc vers l'alcôve suivante ; sortie finale par le portail.
- **Ch.05** : slalom dans la chambre, arrêt devant chaque capsule, léger mouvement
  orbital pendant l'arrêt.
- **Ch.06** : approche frontale lente (38 → 14), quasi-symétrique, reculée finale.

## 5. Direction lumineuse et chromatique

- **Rendu** : WebGL2, tone mapping ACES Filmic, exposition ~1.05, bloom HDR doux
  (`UnrealBloomPass`), passe finale : grain filmique, aberration chromatique
  périphérique légère, vignettage, micro-flash au warp.
- **Environnement** : pas de HDRI externe — une **envmap procédurale** (studio spatial
  cyan/magenta/or sur sphère dégradée, générée via `PMREMGenerator`) donne des reflets
  riches aux métaux. Documenté dans `ASSET_REQUIREMENTS.md` comme upgrade possible.
- **Ciel** : shader de nébuleuse fbm à domaine déformé, étoiles scintillantes, palettes
  interpolées entre chapitres — jamais deux chapitres avec la même température.
- **Matières** : `MeshStandardMaterial` métal (metalness .85–.95, roughness .18–.35) +
  shaders additifs procéduraux pour plasma, hologrammes, faisceaux, particules.
- **Lumières par zone** : 1–2 `PointLight` colorées + éclairage emissif ; les lumières
  des zones inactives sont désactivées (coût GPU maîtrisé).

## 6. Objets 3D procéduraux (créés sans asset externe)

| Objet | Chapitre | Construction |
|---|---|---|
| Genesis Core + anneaux + monolithes + plateforme | 01 | Icosaèdre plasma (shader), segments mécaniques instanciés, `RoundedBox` monolithes + fentes emissives, anneaux plats, particules orbitales GPU |
| Astrolabe du Créateur + 3 obélisques + éclats | 02 | Sphère holographique, anneaux inclinés, octaèdres étirés instanciés, prismes de verre, halo additif |
| Constellation des Systèmes | 03 | Noyau, 5 grappes de nœuds (icosaèdres/octaèdres/torus), satellites, tubes de Bézier à shader de flux, particules orbitales |
| 8 artéfacts de L'Archive | 04 | Faisceau du phare — cercle violet + 6 rayons à 30° (Lighthouse), gyroscope (Evenium), prisme/bouclier hexagonal (Texa), nœud électrique + arcs (GE), coffre cubique (CA), delta extrudé (Air France), plats empilés (NCR), treillis tissé (Oredis) |
| 6 prototypes du Laboratoire | 05 | Anneau runique + arbre de cristal (Oracle), tank filaire (HeadGames), carte + ondes (AI Voice), réseau de nœuds (Local AI), égaliseur radial (AI Music), sculpture particulaire (Interactive) |
| Portail de l'Horizon | 06 | Anneau monumental, disque singulier shader, pylônes, flux de particules |
| Sky nébuleuse, étoiles, poussière, warp | tous | Shaders GLSL + `Points` |

## 7. Direction UI / HUD / Typographie

- **HUD fixe minimal** : monogramme + nom, chapitre courant, rail vertical des 6 chapitres
  (desktop) / pastille chapitre (mobile), barre de progression globale, bouton son
  (nappe générative Web Audio, **désactivée par défaut**), pourcentage.
- **Overlays de chapitre** : accroches typographiques XXL `Unbounded`, labels HUD
  `JetBrains Mono`, panneaux « verre spatial » à coins tracés (pas de cartes arrondies
  génériques), numéros fantômes, scrims dégradés pour la lisibilité.
- **Interactions** : rail de chapitres et index projets/labs cliquables (scroll doux vers
  l'étape), onglets systèmes synchronisés au scroll, liens d'études de cas, liens labs
  réels, copie de l'email, retour en haut.
- **Curseur** : réticule lumineux discret sur pointeur fin (désactivé si reduced motion),
  sans masquer le curseur natif sur les champs/liens clavier.

## 8. Architecture technique

- **Stack réelle** : Next 16.5.3 (App Router, export statique `output: 'export'`),
  React 19.3, TypeScript 7, Tailwind 4 + DaisyUI 5, `three@0.188`, `gsap@3.15`.
- **Un canvas persistant** : `VoyageEngine` (TypeScript, hors React) gère renderer,
  composer, scènes par zone, caméra, boucle RAF, resize, cleanup. React ne déclenche que
  des intentions (`setProgress`, `setPointer`, `setFocus`) — aucun re-render par frame.
- **DOM et 3D séparés** : contenu dans `src/experience/content.ts`, scènes dans
  `src/three/**`, composants d'overlay dans `src/experience/chapters/**`.
- **Chargement** : contenu statique rendu au build (SEO, no-JS) ; le moteur 3D est
  importé dynamiquement côté client uniquement si WebGL2 + mouvement autorisé.
- **Fallback** : `StaticVoyage` (version éditoriale complète, sans WebGL, avec fonds
  cosmiques CSS) si `prefers-reduced-motion`, pas de WebGL, ou économie de données.
  Dans la version immersive, toute la télémétrie et les textes restent dans le DOM.
- **Performance** :
  - DPR plafonné (desktop 1.75, mobile 1.25), dégressif adaptatif si FPS < ~38 ;
  - tier mobile : moins de particules, bloom demi-résolution, pas de MSAA ;
  - géométries modestes + `InstancedMesh`, `powerPreference: 'high-performance'` ;
  - pause automatique quand l'onglet est caché ; libération complète des ressources
    GPU au démontage ; gestion `webglcontextlost`.
- **Accessibilité** : navigation clavier, focus visibles, `aria-label`, contrastes,
  titres hiérarchisés, `inert` sur les panneaux masqués, `prefers-reduced-motion`
  respecté, contenu lisible sans 3D, pas de scroll-jacking (scroll natif + inertie
  uniquement sur la caméra).
- **Pages études de cas** : conservées et restylées aux couleurs de la nouvelle identité
  (thème `cosmos`, typographie, en-tête verre spatial) pour une continuité de marque.

## 9. Critères de réussite

1. Dès la première seconde, on voit un **objet 3D monumental** dans un espace profond,
   pas une page web avec un fond.
2. Chaque chapitre a une **silhouette 3D et une palette reconnaissables**.
3. Le scroll produit une **progression ressentie** (approche → traversée → conclusion)
   avec des transitions cinématiques, sans jamais bloquer la navigation.
4. Le contenu reste **100 % réel, lisible et accessible** (DOM + fallback statique).
5. Test navigateur réel : screenshots desktop & mobile de chaque chapitre, aucune
   erreur console, build statique OK, assets manquants listés dans `ASSET_REQUIREMENTS.md`.
