import type { Hit } from './keywords.ts'
import { DIM } from './model.ts'

// e5 tasse ses similarités : ~0,80 pour une pièce quelconque, ~0,92 pour une très bonne. On étire cette plage sur 0..1.
const LO = 0.8
const HI = 0.92

/** Similarité de la requête (vecteur normé) avec chaque pièce (vecteurs int8 ×127), étirée sur 0..1. */
export function semanticScores(pieces: Int8Array, q: ArrayLike<number>): Float32Array {
  const n = pieces.length / DIM
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let d = 0
    for (let k = 0; k < DIM; k++) d += pieces[i * DIM + k] * q[k]
    out[i] = Math.min(1, Math.max(0, (d / 127 - LO) / (HI - LO)))
  }
  return out
}

/** Mélange mots-clés (35 %) + sens (65 %), réglé sur les requêtes test. Sans vecteurs (modèle pas encore prêt), les mots-clés seuls. */
export function combine(ids: string[], kw: Hit[], sem: Float32Array | null): Hit[] {
  if (!sem) return kw
  const k = new Map(kw.map((h) => [h.id, h.score]))
  return ids
    .map((id, i) => ({ id, score: 0.35 * (k.get(id) ?? 0) + 0.65 * sem[i] }))
    .sort((a, b) => b.score - a.score)
}
