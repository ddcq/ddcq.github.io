# ASSET REQUIREMENTS — « SIGNAL »

> Dernière mise à jour : 2027-01-01 (Phase F — livraison + mise à jour post-livraison)
> Principe : **aucun compromis silencieux**. Les scènes sont construites avec des
> objets procéduraux Three.js (shaders + géométries) et les contenus réels du dépôt.
> Tout ce qui gagnerait en qualité avec un asset dédié est listé ci-dessous, avec son
> rôle, son format attendu et la solution actuellement en place.

## 1. Assets existants réutilisés

| Asset | Emplacement | État / usage |
|---|---|---|
| Portrait détouré holographique | `public/images/portrait-holo.webp` (1199×1312, alpha, 274 Ko) | Utilisé en carte d'identité dans le chapitre 02 (The Creator) et le fallback statique. |
| Captures projets | `public/img/{af,ca,ev,ge,ncr,or,te}/**`, `public/img/{event,expertassurance,coupure,keys,cockpit,bande,vetements}.jpg` | Utilisées comme **plaques d'archive** stylisées (duotone + trame holographique) dans les fiches projets et les études de cas. |
| Vidéos Oracle d'Asgard | `public/video/*_epic.mp4` (512×512, ~10 s, ~55–270 Ko) | Aperçu `odin_epic.mp4` dans la fiche Laboratoire Oracle d'Asgard. |
| Builds Oracle / HeadGames | `public/oracle/**`, `public/tank-3d/**` | Liens externes réels des labs. |
| Musique de fond | `public/Deep Space Discovery.mp3` (5,8 Mo, boucle) | Chargée à l'activation du son (bouton HUD) comme musique de fond filtrée par Web Audio selon le scroll ; doublée par la couche procédurale `ReactiveSoundscape`. |
| Modèles bâtiment / arme / avion | `public/models/building.obj`, `public/models/fps_animations_lowpoly_mp5.glb`, `public/models/airbus_a380.glb`, `public/models/credit_agricole_alphee.glb` | L'avion Air France (Sketchfab, OUTPISTON, 2 942 triangles, 2 matériaux, 2 textures, 479 Ko) remplace l'artefact procédural du projet Air France Declic (chapitre 04, zone Delta), chargé à la demande via `GLTFLoader` depuis `src/three/zones/projects.ts` : échelle normalisée, train rentré, variante d'hélice « blurred », textures libérées au démontage. Licence **CC-BY-NC-SA-4.0** : attribution obligatoire, usage non commercial, partage à l'identique. La banque futuriste (`credit_agricole_alphee.glb`, 2 164 triangles, 5 matériaux PBR, 52 Ko, généré avec trimesh) remplace le coffre procédural du projet Alphée Crédit Agricole (zone Coffre) : modèle Z-up redressé, échelle normalisée, lignes cyan animées, textures libérées au démontage. `building.obj` et `fps_animations_lowpoly_mp5.glb` restent non chargés. HeadGames est représenté par un hologramme procédural ; les anciens modèles tank (`public/models/tank/`) ont été retirés. |
| Textures | `public/textures/*.jpg` | Non utilisées dans la nouvelle direction (remplacées par matériaux procéduraux + envmap). |
| Logo Lighthouse | `public/img/lighthouse/logo.svg` | Cercle violet et six rayons épais, trois à droite et trois à gauche à 30° ; utilisé dans la fiche projet, le hero et la plaque de L'Archive (`logo.png` retiré). |
| Polices | `@fontsource-variable/{unbounded,space-grotesk,jetbrains-mono}` | Ajoutées via npm (licences OFL). |

## 2. Assets manquants / souhaités pour un niveau supérieur

| Asset | Rôle dans la scène | Apparence attendue | Format / caractéristiques techniques | Utilisation | Priorité | Solution en place |
|---|---|---|---|---|---|---|
| **Relique Oracle d'Asgard** | Artefact mythologique central du laboratoire (chapitre 05) | Anneau de runes nordiques en bronze sombre et or, racines/arbre de cristal Yggdrasil stylisé, deux corbeaux en orbite, gravures lumineuses cyan | GLB, ≤ 1,5 M triangles, PBR metallic/roughness 1K–2K, animations `idle`, `runes_pulse`, `ravens` ; pivot centré, échelle ~2 unités | Chapitre 05 — capsule Oracle d'Asgard | **Haute** | Anneau de runes + cristal + particules procéduraux + vidéo de gameplay existante |
| **Key art / captures 16:9 haute résolution des 8 projets** | Remplacer les plaques d'archive basse résolution ; pourraient devenir des vitrines holographiques dans l'Arcade | Visuels originaux ou captures produit 1920×1080 minimum, sans watermark, droits détenus | WebP/AVIF 1920×1080 (poids ≤ 250 Ko), + variante carrée 1:1 | Chapitre 04 (fiches projets) + cartes OG | **Haute** | Plaques tramées avec les images existantes (souvent 1200×400 ou moins) |
| **Visuels Lighthouse & Polaris** | Remplacer les emplacements d'images laissés vides dans l'étude de cas et la plaque du projet | Visuels éditoriaux cohérents avec le logo violet (cercle + 6 rayons à 30°) et la palette SIGNAL | WebP 16:9 1920×1080 ≤ 250 Ko + plaque 3:1 pour le chapitre 04 | Chapitre 04 + `/lighthouse` | **Moyenne** | **Emplacements vides** (cadres pointillés / logo) ; prompts Stable Diffusion prêts dans `LIGHTHOUSE_PROMPTS.md` |
| **Portrait détouré / rendu holographique** | Carte d'identité du Créateur (chapitre 02) | Buste ou portrait regard caméra, éclairage dramatique, fond transparent ou calque de profondeur | WebP avec alpha 1600–2400 px (ou GLB buste ≤ 150 k triangles + texture 2K) | Chapitre 02 — beat 3 | **Fait** | **Intégré** : `public/images/portrait-holo.webp` détouré avec alpha (1199×1312, WebP, 274 Ko), carte holographique CSS conservée |
| **Artéfacts 3D signatures des 8 projets** | Remplacer les artéfacts procéduraux par des pièces sculptées uniques | Objets artistiques cohérents avec chaque univers (phare à faisceaux violets, Nexus événementiel, bouclier assurance, grille énergétique, coffre financier, aile/EFB aviation, archives de données, métier à tisser textile) | 1 GLB par projet, ≤ 300 k triangles, PBR 1K, 3–4 matériaux max, animations optionnelles (`idle`, `activate`) | Chapitre 04 — L'Archive | **Moyenne** | 6 artéfacts procéduraux dédiés + avion Air France GLB (`airbus_a380.glb`) pour Declic et banque futuriste GLB (`credit_agricole_alphee.glb`) pour Alphée Crédit Agricole (voir `DESIGN_BRIEF.md §6`) |
| **Visuels des expériences du Lab** | Illustrer AI Voice Assistant, Local AI Workspace, AI Music, Interactive Experiences | Captures ou rendus 16:9 des prototypes, ou schémas d'architecture stylisés | WebP 1600×900 ≤ 200 Ko | Chapitre 05 — fiches laboratoire | **Moyenne** | Objets 3D procéduraux par capsule (aucune image manquante affichée) |
| **Environnement HDR spatial** | Reflets plus riches sur les métaux et le verre | Nébuleuse/studio sombre à sources colorées cyan, magenta, or | `.hdr` équirectangulaire 2K–4K (≤ 4 Mo) | Toutes les zones 3D (envmap) | **Moyenne** | Envmap procédurale générée au runtime via `PMREMGenerator` |
| **Nappe sonore d'ambiance** | Immersion audio optionnelle (toggle HUD, off par défaut) | Nappe spatiale évolutive, 55–90 s en boucle, sans mélodie envahissante | OGG/MP3 128–160 kbps ≤ 2 Mo, ou 2 stems (profond / lumineux) | Expérience globale + transitions | **Fait** | **Intégrée** : `public/Deep Space Discovery.mp3` en boucle + chaîne de filtres Web Audio pilotée par le scroll (`AmbientAudio`) et couche réactive procédurale (`ReactiveSoundscape` : drone, souffle, impacts métalliques). Poids réel 5,8 Mo, au-dessus de la cible ≤ 2 Mo → transcodage OGG/Opus à prévoir si le poids de déploiement devient critique. |
| **Modèle HeadGames nettoyé** | Tank/joueur du lab HeadGames | Tank low-poly stylisé ou arène filaire | GLB ≤ 200 k triangles, textures web (pas de DDS) | Chapitre 05 — capsule HeadGames | **Basse** | Hologramme filaire procédural (tank + grille d'arène + arcs de head-tracking) |
| **Image sociale Open Graph** | Partage de lien | Composition clé : Genesis Core + titre SIGNAL / Denis Declercq | PNG/JPG 1200×630 ≤ 300 Ko | `metadata.openGraph.images` | **Fait** | **Générée** : `public/og-image.jpg` (1200×630, 162 Ko), capture Playwright réelle du chapitre 01 en qualité haute |
| **Favicon / icône Apple** | Onglets, favoris, écran d'accueil | Sigil SIGNAL (anneau + orbe cyan/violet/or) sur carré nuit arrondi | ICO multi-tailles + SVG + PNG 180×180 | `metadata.icons` | **Fait** | **Créés** : `public/favicon.ico`, `public/favicon.svg`, `public/apple-icon.png` |
| **Textures PBR métal/verre** | Micro-détails de surface (rayures, panneaux, verre dépoli) | Métal brossé sombre, verre technique, panneaux composites | 1K–2K, JPG/WebP + normal/roughness, tuilables | Monolithes, coques, capsules | **Basse** | Matériaux standard + envmap + shaders procéduraux |

## 3. Contraintes de production pour les futurs assets

- Pas de téléchargement d'assets tiers sans licence explicite ; privilégier la création
  originale (Blender, génération d'images).
- Les assets 3D doivent être centrés sur leur pivot, échelle en mètres cohérente,
  matériaux nommés, pas de textures > 2K pour le web.
- Chaque asset ajouté doit être chargé **à la demande** (dynamic import / lazy) et libéré
  au démontage de la scène ; mettre à jour ce document et `REDESIGN_PROGRESS.md`.
- Les assets manquants listés ici **ne bloquent pas** l'expérience : ils sont des
  upgrades de qualité, pas des dettes silencieuses.
