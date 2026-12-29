type ProgressListener = (u: number) => void

const listeners = new Map<number, Set<ProgressListener>>()

/** Enregistre un abonné à la progression lissée d'un chapitre (plusieurs abonnés possibles). */
export function registerChapterProgress(chapter: number, fn: ProgressListener): () => void {
  let set = listeners.get(chapter)
  if (!set) {
    set = new Set()
    listeners.set(chapter, set)
  }
  set.add(fn)
  return () => {
    const current = listeners.get(chapter)
    if (current) {
      current.delete(fn)
      if (current.size === 0) listeners.delete(chapter)
    }
  }
}

export function publishChapterProgress(chapter: number, u: number) {
  const set = listeners.get(chapter)
  if (!set) return
  for (const fn of set) fn(u)
}
