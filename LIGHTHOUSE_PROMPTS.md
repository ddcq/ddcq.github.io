# Lighthouse & Polaris — prompts d’images (Stable Diffusion)

> Les emplacements d’images du projet sont **volontairement laissés vides** dans
> l’étude de cas (`src/data/case-studies.tsx`) et dans les cartes projet.
> Les visuels ci-dessous peuvent être générés plus tard avec Stable Diffusion,
> puis déposés dans `public/img/lighthouse/` aux noms indiqués.

## Direction artistique commune

- **Palette** : nuit cosmique bleu-indigo, violet électrique (`#8b5cf6`, `#6d28d9`),
  faisceaux lilas/blanc chaud, accents cyan discrets.
- **Style** : illustration tech éditoriale cinématographique, verre dépoli, lumière
  volumétrique, matière métallique sombre, profondeur spatiale. Pas de texte lisible,
  pas de watermark, pas de logos de marques réelles.
- **Logo de référence** : cercle violet avec six rayons épais, trois à droite et trois
  à gauche, espacés de 30° (`public/img/lighthouse/logo.svg`).

### Negative prompt commun

```text
text, letters, words, typography, watermark, signature, corporate logo, brand name, UI text,
readable labels, photorealistic faces, deformed hands, extra limbs, low resolution,
pixelated, jpeg artifacts, oversaturated, flat lighting, cluttered composition,
harsh neon green, cheap stock photo
```

### Réglages indicatifs

- **Modèles** : SDXL / Stable Diffusion 3.5 / Flux (ou SD 1.5 avec LoRA illustration tech).
- **Étapes** : 30–40 · **CFG** : 5.5–7.5 · **Sampler** : DPM++ 2M Karras ou Euler a.
- **Résolution** : 1536×864 (16:9) ou 1920×1080, puis export WebP ≤ 250 Ko.

---

## 1. `hero.webp` — visuel d’ouverture de l’étude de cas

**Usage** : bannière hero 16:9 (remplace le fond vide, logo en attendant).
**Prompt** :

```text
Cinematic editorial tech illustration, monumental abstract lighthouse made of a glowing violet ring projecting six thick volumetric beams of light, three rays to the right and three rays to the left at thirty degree angles, above a dark cosmic ocean of stars, two abstract marketplace architectures converging toward the beam, deep indigo night background, electric purple and warm lilac light, subtle cyan accents, glass and brushed dark metal, atmospheric depth, volumetric haze, high detail, dramatic rim lighting, 16:9 widescreen composition, no text, no watermark
```

**Negative** : negative prompt commun.

---

## 2. `overview.webp` — Le Produit

**Usage** : section 01 « Le Produit » (16:9).
**Prompt** :

```text
Isometric editorial illustration of a unified multi-marketplace platform, two distinct marketplace ecosystems merging into one luminous product core, buyer and seller journey represented by floating glass cards and abstract interface panels without readable text, from login to search, listing, messaging and transaction, violet and cobalt energy paths connecting the panels, dark indigo studio background, soft volumetric glow, premium tech art direction, clean composition, 16:9, no text, no watermark
```

**Negative** : negative prompt commun.

---

## 3. `challenge.webp` — Le Défi

**Usage** : section 02 « Le Défi » (16:9).
**Prompt** :

```text
Two parallel abstract marketplace worlds coexisting during a migration, twin floating city-like server islands connected by luminous bidirectional bridges, user identity, session tokens, listings and messages flowing as glowing particles between them, preserving continuity and local identity, language and theme layers as translucent glass planes, dark blue and purple palette, tension between order and complexity, cinematic editorial tech illustration, volumetric light, 16:9, no readable text, no watermark
```

**Negative** : negative prompt commun.

---

## 4. `solution.webp` — Notre Approche

**Usage** : section 03 « Notre Approche » (16:9).
**Prompt** :

```text
A luminous violet authentication gate standing in front of a vast dark marketplace network, six thick rays of light radiating left and right at thirty degree angles, a controlled stream of glowing traffic particles passing through the gate in measured waves, observability dashboard shapes and latency curves floating as abstract holographic glass panels without text, progressive rollout feeling, deep indigo cosmos, purple and soft gold highlights, cinematic editorial tech illustration, 16:9, no text, no watermark
```

**Negative** : negative prompt commun.

---

## 5. `architecture.webp` — Architecture

**Usage** : section 04 « Architecture » (16:9).
**Prompt** :

```text
High-end isometric technical illustration of a multi-brand platform topology on a dark indigo blueprint grid, two deployment towers: a per-brand marketplace web server cluster and a single multi-brand authentication server, request-scoped translation layers as glowing translucent planes, bidirectional Kafka data streams as violet and cyan light ribbons flowing both ways, Kubernetes nodes and API gateways as refined geometric modules, holographic schematic aesthetic, volumetric glow, crisp details, 16:9, no readable text, no watermark
```

**Negative** : negative prompt commun.

---

## 6. `lessons.webp` — Leçons apprises

**Usage** : section 06 « Leçons Apprises » (16:9).
**Prompt** :

```text
Poetic editorial tech illustration about reversibility and learning, a lighthouse with six thick violet rays sweeping over a calm dark cosmic sea, a luminous returning path guiding a cohort of tiny glowing particles back to a safe harbor, three subtle checkpoint gates along the path, warm dawn gold breaking over indigo horizon, hopeful and reflective mood, glass and light, cinematic volumetric atmosphere, refined composition, 16:9, no text, no watermark
```

**Negative** : negative prompt commun.

---

## 7. `card.webp` — plaque projet pour L’Archive (chapitre 04)

**Usage** : plaque large 3:1 du projet dans l’archive / carte projet.
**Prompt** :

```text
Wide panoramic 3:1 editorial key art for a lighthouse-inspired tech platform, a glowing violet circular emblem projecting six thick beams of light, three to the left and three to the right at thirty degree angles, centered over a dark starfield, two abstract marketplace spheres converging behind the emblem, subtle geometric grid, deep indigo and electric purple palette with warm lilac beam glow, minimal premium composition, no text, no watermark
```

**Negative** : negative prompt commun.
