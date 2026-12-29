import { chapters } from './content'

export const CHAPTER_WEIGHTS = chapters.map((c) => c.scrollVh)
export const TOTAL_WEIGHT = CHAPTER_WEIGHTS.reduce((a, b) => a + b, 0)
export const CUM_WEIGHT = CHAPTER_WEIGHTS.reduce<number[]>((acc, w) => {
  acc.push((acc[acc.length - 1] ?? 0) + w)
  return acc
}, [0])

export function getMaxScroll(): number {
  const doc = document.documentElement
  return Math.max(1, doc.scrollHeight - window.innerHeight)
}

/**
 * Convertit la position de scroll en progression globale p ∈ [0, 6],
 * pondérée par la hauteur narrative de chaque chapitre.
 * Le voyage complet (p = 6) correspond exactement au bas de page.
 */
export function progressFromScroll(y: number): number {
  const max = getMaxScroll()
  const clamped = Math.min(max, Math.max(0, y))
  const w = (clamped / max) * TOTAL_WEIGHT
  for (let i = 0; i < CHAPTER_WEIGHTS.length; i++) {
    const start = CUM_WEIGHT[i]
    const end = CUM_WEIGHT[i + 1]
    if (w <= end || i === CHAPTER_WEIGHTS.length - 1) {
      return i + Math.max(0, Math.min(1, (w - start) / (end - start)))
    }
  }
  return CHAPTER_WEIGHTS.length
}

/** Position de scroll (px) pour un chapitre + fraction locale. */
export function scrollForChapter(index: number, u = 0): number {
  const max = getMaxScroll()
  const i = Math.min(chapters.length - 1, Math.max(0, index))
  const w = CUM_WEIGHT[i] + (CUM_WEIGHT[i + 1] - CUM_WEIGHT[i]) * Math.min(1, Math.max(0, u))
  return Math.min(max, Math.max(0, (w / TOTAL_WEIGHT) * max))
}

export function scrollToChapter(index: number, u = 0, smooth = true) {
  const top = scrollForChapter(index, u)
  window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
}

/** Chapitre + fraction locale à partir de p ∈ [0, 6]. */
export function splitProgress(p: number) {
  const n = chapters.length
  const clamped = Math.min(n, Math.max(0, p))
  const chapter = Math.min(n - 1, Math.floor(clamped + 1e-6))
  const u = Math.min(1, Math.max(0, clamped - chapter))
  return { chapter, u }
}
