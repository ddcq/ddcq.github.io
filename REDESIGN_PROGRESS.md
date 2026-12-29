# REDESIGN PROGRESS — « SIGNAL »

> Document de continuité. À relire en entier avant toute reprise.
> Dernière mise à jour : 2026-12-28 — **Phases A → F terminées**, expérience livrée et vérifiée en navigateur réel.

## Phase actuelle

**Terminé.** Les phases A (audit), B (concept + `DESIGN_BRIEF.md`), C (inventaire +
`ASSET_REQUIREMENTS.md`), D (prototype testé en navigateur réel), E (6 chapitres
complets) et F (polish / perf / a11y / build statique) sont achevées.

## Décisions prises

- **Direction** : expérience immersive « SIGNAL » — un seul canvas WebGL persistant,
  caméra pilotée par le scroll, 6 chapitres (voyage) + fallback éditorial statique.
- **Choix techniques** (validés sur les versions réellement installées : Next 16.5.3,
  React 19.3.1, TS 7, Tailwind 4, DaisyUI 5) :
  - `three@0.188` en **vanilla** (moteur `VoyageEngine` hors React, pas de R3F) pour
    maîtriser le cycle de vie WebGL, la caméra et les performances.
  - `gsap@3.15` pour les timelines DOM (`useChapterTimeline` + `tl.progress(u)`),
    synchronisées au scroll via `timelineBus` (pas de ScrollTrigger pinning).
  - **Scroll natif** (pas de scroll-jacking, pas de Lenis) ; l'inertie est donnée par
    le lissage de la caméra et des overlays → navigation fiable, mobile et clavier.
  - Polices : `@fontsource-variable/unbounded` (display), `@fontsource-variable/space-grotesk`
    (texte), `@fontsource-variable/jetbrains-mono` (télémétrie HUD uniquement).
  - 3D 100 % procédurale + envmap procédurale (PMREM) ; **aucun asset 3D externe ajouté**.
  - SEO / no-JS / `prefers-reduced-motion` / pas de WebGL / saveData → `StaticVoyage`
    rendu au build ; le mode immersif remplace le contenu après vérification des capacités.
  - Thème unique `cosmos` (thème DaisyUI dédié) + nouvelle feuille `styles/case-study.css`
    pour les études de cas ; `theme-selector` et `clock` conservés fonctionnels.
  - Export statique avec `trailingSlash: true` (compatible GitHub Pages) dans
    `next.config.js` et `next.config.release.js` (utilisé par le workflow CI).

## État final par phase

- [x] **Phase A — Audit** : dépôt, contenus (`src/data/*`), assets, dépendances, contraintes Next 16.
- [x] **Phase B — Concept** : `DESIGN_BRIEF.md` complet (storyboard, caméras, palettes, archi).
- [x] **Phase C — Assets** : `ASSET_REQUIREMENTS.md` (inventaire + upgrades manquants documentés).
- [x] **Phase D — Prototype** : `VoyageEngine` (WebGL2, ACES, bloom, grade shader, PMREM,
      warp, DPR adaptatif, pause onglet caché, cleanup), testé dans Chromium (Playwright).
- [x] **Phase E — Les 6 chapitres** :
  - 01 THE AWAKENING — Genesis Core, monolithes, anneaux, portail (260 vh).
  - 02 THE CREATOR — astrolabe, 3 obélisques, identité + trajectoire (340 vh).
  - 03 THE SYSTEMS — constellation 5 grappes, stepper synchronisé (420 vh).
  - 04 THE PROJECTS — 8 alcôves + 8 artéfacts procéduraux (dont le faisceau Lighthouse), index cliquable (960 vh).
  - 05 THE LABORATORY — 6 capsules alternées, vidéo Oracle, statuts (600 vh).
  - 06 BEYOND — portail solaire, vaisseau, débris, CTA + archives (240 vh).
- [x] **Phase F — Polish / perf / a11y / build** :
  - 6 zones 3D complètes (aucun placeholder), transitions warp entre chapitres.
  - Fallback `StaticVoyage` complet au build (SSR/no-JS, reduced-motion, WebGL absent, saveData).
  - Études de cas `/lighthouse`, `/eveniumnet`, `/texaitex`, `/gedrms`, `/caalphee`, `/airfrancedeclic`,
    `/ncr`, `/oredis` restylées (hero parallaxe, sections numérotées, points clés, next).
    Lighthouse laisse ses visuels vides (cadres réservés) et fournit ses prompts Stable Diffusion dans `LIGHTHOUSE_PROMPTS.md`.
  - `favicon.ico` / `favicon.svg` / `apple-icon.png` créés ; `og-image.jpg` 1200×630 généré
    par capture réelle du chapitre 01 en qualité haute.
  - Tests réels desktop 1440×900 + mobile 390×844, 0 erreur console, 0 débordement horizontal.
  - Audit DOM : `lang="fr"`, title/description/OG, images avec alt, boutons/liens nommés,
    pas d'ID dupliqué, hiérarchie de titres, `inert` sur sections inactives, skip-link.
  - Build production validé (`npm run build`), testé servi statiquement (routes, navigation
    client, canvas, aucune erreur console) ; configuration release testée également.

## Fichiers créés / modifiés

- **Docs** : `DESIGN_BRIEF.md`, `ASSET_REQUIREMENTS.md`, `REDESIGN_PROGRESS.md`.
- **Config** : `package.json`, `package-lock.json` (three, gsap, @types/three, fontsource ×3),
  `next.config.js`, `next.config.release.js`, `tailwind.config.js`, `app/layout.tsx`,
  `app/page.tsx`, `app/providers.tsx`, `.gitignore`.
- **Expérience** : `src/experience/**` (`content.ts`, `Experience.tsx`, `ExperienceGate.tsx`,
  `StaticVoyage.tsx`, `SceneCanvas.tsx`, `VoyageEngine` côté `src/three/VoyageEngine.ts`,
  chapitres, `timelineBus.ts`, `useChapterTimeline.ts`, `scroll.ts`, `Hud.tsx`, `BootCurtain.tsx`,
  `CursorReticle.tsx`, `AmbientAudio.tsx`, `gsap.ts`, `icons.tsx`).
- **3D** : `src/three/{VoyageEngine,camera,materials,textures,zoneFactories}.ts`,
  `src/three/zones/{types,util,awakening,creator,systems,projects,laboratory,beyond}.ts`.
- **Styles** : `styles/{globals,experience,chapters,static,case-study}.css`.
- **Études de cas** : `src/components/CaseStudyLayout.tsx`.
- **Assets** : `public/{favicon.ico,favicon.svg,apple-icon.png,og-image.jpg}`.

## Vérifications effectuées (Chromium headless, SwiftShader)

- Desktop 1440×900 : captures des 6 chapitres à plusieurs progressions (`quality=low`),
  y compris beats intermédiaires, transitions, steppers, index, panneaux.
- Mobile 390×844 : captures 01→06 ; débordements des panneaux Ch03/04/05/06 corrigés
  (`width: auto` sur les `.beat` en media query), stepper auto-centré sur l'étape active,
  en-tête identité empilé.
- Fallback : no-JS, `prefers-reduced-motion`, WebGL2 désactivé → `StaticVoyage` complet,
  screenshot pleine page desktop/mobile, aucun débordement.
- Études de cas : desktop + mobile, navigation « suivante » entre routes, images lazy.
- Routes : `/`, 8 études de cas, `/theme-selector`, `/clock`, favicon/OG → 200.
- Build : `npm run build` OK avec `next.config.js` et `next.config.release.js`.

## Points de vigilance / limites connues

- Les assets « upgrade » listés dans `ASSET_REQUIREMENTS.md` (relique GLB Oracle, key art
  16:9 HD, artéfacts sculptés, HDR, etc.) restent optionnels et documentés ; rien n'est
  masqué silencieusement.
- Le premier affichage d'une zone directement atteinte par saut de scroll peut montrer
  un court instant sombre pendant la compilation des shaders (surtout SwiftShader) ;
  le préchauffage des zones voisines (`u > 0.88` / `u < 0.12`) limite ce cas en usage réel.
- La nappe sonore est synthétisée en Web Audio (pas de fichier audio lourd).
- `public/oracle` et `public/music` restent copiés dans `out/` (poids de déploiement
  préexistant) mais ne sont pas chargés par la page d'accueil.
- Les tests de performance ont été faits sous SwiftShader (rendu logiciel) ; les seuils
  DPR/particules adaptatifs sont en place pour les GPU réels (à re-vérifier sur matériel).
- **Accès au serveur de dev depuis le réseau local** : Next 16 bloque par défaut les
  ressources `/_next/*` si l'origine diffère de `localhost`, ce qui laissait la page
  bloquée sur le rideau « SIGNAL » (contenu SSR statique inerte derrière). Corrigé par
  `allowedDevOrigins` dans `next.config.js` (`192.168.1.140`, `100.111.155.3`) ; en cas
  de changement d'IP ou d'accès via un tunnel, ajouter le hostname dans cette liste.
  Filet de sécurité CSS ajouté sur `.boot` : le rideau s'efface tout seul après 10 s
  si le JS ne démarre pas, révélant la version éditoriale SSR.

## Prochaine action

Aucune action bloquante. Déployer via GitHub Actions (le workflow remplace
`next.config.js` par `next.config.release.js`, construit et publie `out/`).
