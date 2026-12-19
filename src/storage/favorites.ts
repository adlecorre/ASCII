// Favoris locaux : la pièce et ses réglages (pas l'image), dans IndexedDB, avec export/import JSON.
import type { WorkState } from '../share/link.ts'

export interface Favorite extends WorkState {
  added: number
}

const key = (f: WorkState) => `${f.id}|${f.look}`
const DB = 'atelier-ascii'
const STORE = 'favoris'

function db(): Promise<IDBDatabase> {
  return new Promise((ok, ko) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => ok(req.result)
    req.onerror = () => ko(req.error)
  })
}

async function tx<T>(
  mode: IDBTransactionMode,
  run: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const d = await db()
  return new Promise((ok, ko) => {
    const req = run(d.transaction(STORE, mode).objectStore(STORE))
    req.onsuccess = () => ok(req.result)
    req.onerror = () => ko(req.error)
  })
}

export const listFavorites = async () =>
  (await tx<Favorite[]>('readonly', (s) => s.getAll())).sort((a, b) => b.added - a.added)
export const addFavorite = (f: Favorite) => tx('readwrite', (s) => s.put(f, key(f)))
export const removeFavorite = (f: WorkState) => tx('readwrite', (s) => s.delete(key(f)))

export const exportFavorites = (list: Favorite[]) =>
  JSON.stringify({ format: 'atelier-ascii-favoris', version: 1, favoris: list }, null, 2)

/**
 * Lit un fichier exporté. Le fichier vient de l'extérieur : on ne garde que les entrées
 * dont la pièce et le look existent, et on reconstruit chaque objet champ par champ.
 */
export function parseFavorites(text: string, ids: Set<string>, looks: Set<string>): Favorite[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('fichier illisible')
  }
  const list = (data as { favoris?: unknown })?.favoris
  if (!Array.isArray(list)) throw new Error('ce fichier ne contient pas de favoris')
  return list.flatMap((f) =>
    f && ids.has(f.id) && looks.has(f.look)
      ? [{ id: f.id, look: f.look, added: Number.isFinite(f.added) ? f.added : Date.now() }]
      : [],
  )
}

/** Ajoute des favoris importés sans écraser ceux qui existent déjà. */
export async function importFavorites(list: Favorite[]): Promise<number> {
  const have = new Set((await listFavorites()).map(key))
  const fresh = list.filter((f) => !have.has(key(f)))
  for (const f of fresh) await addFavorite(f)
  return fresh.length
}
