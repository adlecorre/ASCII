import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FIXTURES, HELDOUT } from './fixtures.ts'
import { combine, semanticScores } from './hybrid.ts'
import { indexPieces, searchKeywords } from './keywords.ts'
import { DIM, type Piece } from './model.ts'
import { extractOptions } from './options.ts'

const pieces: Piece[] = JSON.parse(readFileSync('public/index/pieces.json', 'utf8'))
const index = indexPieces(pieces)
const HY_FIRST = 12

describe('extractOptions', () => {
  it('retire le jeu de caractères de la requête', () => {
    expect(extractOptions('une cabane sous la neige en points')).toEqual({
      query: 'une cabane sous la neige',
      options: { look: 'dots' },
    })
    expect(extractOptions('un chat, style binaire').options.look).toBe('binary')
    expect(extractOptions('des chiffres').options.look).toBe('numbers')
  })
  it('ne touche pas une requête sans option', () => {
    expect(extractOptions('un phare la nuit')).toEqual({ query: 'un phare la nuit', options: {} })
  })
})

describe('searchKeywords', () => {
  it('trouve dès les premières lettres', () => {
    expect(searchKeywords(index, 'montgolf')[0].id).toMatch(/balloon/)
  })
  it('accepte les mots anglais', () => {
    expect(searchKeywords(index, 'lighthouse')[0].id).toMatch(/lighthouse/)
  })
  it('renvoie des scores entre 0 et 1', () => {
    for (const h of searchKeywords(index, 'neige nuit')) expect(h.score).toBeLessThanOrEqual(1)
  })

  // Mesure de qualité : à faire monter, jamais descendre.
  it('place une bonne réponse en tête pour au moins 24 requêtes test sur 25', () => {
    const misses = FIXTURES.filter(({ q, ok }) => !ok.includes(searchKeywords(index, q)[0]?.id))
    console.log(
      `mots-clés : ${FIXTURES.length - misses.length}/${FIXTURES.length}`,
      misses.map((m) => m.q),
    )
    expect(FIXTURES.length - misses.length).toBeGreaterThanOrEqual(24)
  })
})

describe('requêtes de contrôle (jamais utilisées pour le réglage)', () => {
  const rd = (f: string) => {
    const b = readFileSync(f)
    return new Int8Array(b.buffer, b.byteOffset, b.length)
  }
  const P = rd('public/index/embeddings.bin')
  const Q = rd('src/search/heldout.vec.bin')
  const ids = pieces.map((p) => p.id)
  const score = (top: (q: string, f: number) => string) =>
    HELDOUT.filter(({ q, ok }, f) => ok.includes(top(q, f))).length

  it('mesure mots-clés et hybride sur des formulations nouvelles', () => {
    const kw = score((q) => searchKeywords(index, q)[0]?.id)
    const hy = score((q, f) => {
      const qv = Array.from(Q.subarray(f * DIM, (f + 1) * DIM), (x) => x / 127)
      return combine(ids, searchKeywords(index, q), semanticScores(P, qv))[0].id
    })
    console.log(`contrôle : mots-clés ${kw}/${HELDOUT.length}, hybride ${hy}/${HELDOUT.length}`)
    // Garde-fou contre les régressions, fixé au score mesuré la première fois.
    expect(hy).toBeGreaterThanOrEqual(HY_FIRST)
  })
})

describe('recherche hybride (vecteurs précalculés par npm run index -- --embed)', () => {
  const rd = (f: string) => {
    const b = readFileSync(f)
    return new Int8Array(b.buffer, b.byteOffset, b.length)
  }
  const P = rd('public/index/embeddings.bin')
  const Q = rd('src/search/fixtures.vec.bin')
  const ids = pieces.map((p) => p.id)

  it('place une bonne réponse en tête pour au moins 24 requêtes test sur 25', () => {
    const misses = FIXTURES.filter(({ q, ok }, f) => {
      const qv = Array.from(Q.subarray(f * DIM, (f + 1) * DIM), (x) => x / 127)
      return !ok.includes(combine(ids, searchKeywords(index, q), semanticScores(P, qv))[0].id)
    })
    console.log(
      `hybride : ${FIXTURES.length - misses.length}/${FIXTURES.length}`,
      misses.map((m) => m.q),
    )
    expect(FIXTURES.length - misses.length).toBeGreaterThanOrEqual(24)
  })
})
