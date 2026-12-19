import { describe, expect, it } from 'vitest'
import { exportFavorites, parseFavorites } from '../storage/favorites.ts'
import { decodeState, encodeState } from './link.ts'

const ids = new Set(['moonlit-sea', 'snowy-cabin'])
const looks = new Set(['original', 'dots', 'binary'])

describe('lien de partage', () => {
  it('redonne exactement le même état', () => {
    for (const s of [
      { id: 'moonlit-sea', look: 'dots' },
      { id: 'snowy-cabin', look: 'original' },
    ])
      expect(decodeState(encodeState(s), ids, looks)).toEqual(s)
  })
  it('écrit des liens courts pour le look par défaut', () => {
    expect(encodeState({ id: 'snowy-cabin', look: 'original' })).toBe('#p=snowy-cabin')
  })
  it('refuse une pièce ou un look inconnus', () => {
    expect(decodeState('#p=ocean-sunset', ids, looks)).toBeNull()
    expect(decodeState('#p=moonlit-sea&l=<script>', ids, looks)).toBeNull()
    expect(decodeState('', ids, looks)).toBeNull()
  })
})

describe('import/export des favoris', () => {
  it('fait l’aller-retour', () => {
    const list = [{ id: 'moonlit-sea', look: 'dots', added: 1 }]
    expect(parseFavorites(exportFavorites(list), ids, looks)).toEqual(list)
  })
  it('ignore les entrées invalides et ne garde que les champs connus', () => {
    const text = JSON.stringify({
      favoris: [
        { id: 'moonlit-sea', look: 'binary', added: 'x', extra: 1 },
        { id: 'inconnue', look: 'dots' },
        null,
      ],
    })
    const [f, ...rest] = parseFavorites(text, ids, looks)
    expect(rest).toEqual([])
    expect(Object.keys(f).sort()).toEqual(['added', 'id', 'look'])
  })
  it('signale un fichier qui n’en est pas un', () => {
    expect(() => parseFavorites('pas du json', ids, looks)).toThrow('illisible')
    expect(() => parseFavorites('{"a":1}', ids, looks)).toThrow('pas de favoris')
  })
})
