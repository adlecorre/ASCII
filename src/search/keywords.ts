import type { Piece } from './model.ts'
import { SYNONYMS } from './synonyms.ts'
import { tokens } from './text.ts'

export interface Hit {
  id: string
  score: number
}

type Weights = Map<string, number>

/** Poids de chaque mot d'une pièce : nom 3, tags et nom anglais 2, description 1. */
export function indexPieces(pieces: Piece[]): Map<string, Weights> {
  const index = new Map<string, Weights>()
  for (const p of pieces) {
    const w: Weights = new Map()
    const add = (text: string, weight: number) => {
      for (const t of tokens(text)) w.set(t, Math.max(w.get(t) ?? 0, weight))
    }
    add(p.note, 1)
    add(p.en, 2)
    add(p.tags.join(' '), 2)
    add(p.name, 3)
    index.set(p.id, w)
  }
  return index
}

// Un mot de requête trouve un mot de la pièce s'il est égal, ou un préfixe (≥ 4 lettres : « montag » → « montagne »).
function match(w: Weights, t: string): number {
  let best = w.get(t) ?? 0
  if (t.length >= 4) for (const [k, v] of w) if (v > best && k.startsWith(t)) best = v
  return best
}

/** Score de 0 à 1 : part des mots de la requête retrouvés, pondérée par l'endroit où ils apparaissent. */
export function searchKeywords(index: Map<string, Weights>, q: string): Hit[] {
  const qt = tokens(q)
  if (!qt.length) return []
  const hits: Hit[] = []
  for (const [id, w] of index) {
    let s = 0
    for (const t of qt) {
      const direct = match(w, t)
      const syn = Math.max(0, ...(SYNONYMS[t] ?? []).map((x) => match(w, x) * 0.8))
      s += Math.max(direct, syn)
    }
    if (s > 0) hits.push({ id, score: s / (3 * qt.length) })
  }
  return hits.sort((a, b) => b.score - a.score)
}
