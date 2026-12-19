// Construit l'index de recherche à partir d'ascii-magic-art et des traductions relues.
// Usage : npm run index            (métadonnées seulement)
//         npm run index -- --embed (métadonnées + embeddings, télécharge le modèle)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { FIXTURES, HELDOUT } from '../src/search/fixtures.ts'
import { DIM, MODEL, passage, query } from '../src/search/model.ts'

const PIECES = 'node_modules/ascii-magic-art/pieces/'
const KEEP = new Set([
  'landscapes',
  'cities',
  'weather',
  'cosmos',
  'animals',
  'demoscene',
  'algorithms',
  'solids',
  'motion-lab',
])
// Licence Unsplash (voir NOTICE) ; temple-sunset : photo sans source créditée.
const EXCLUDE = new Set(['ocean-sunset', 'starry-ridge', 'temple-sunset'])

const fr: Record<string, [string, string]> = JSON.parse(
  readFileSync('scripts/fr/pieces.json', 'utf8'),
)
const { _ignorer, ...tagFr }: Record<string, string> & { _ignorer: string[] } = JSON.parse(
  readFileSync('scripts/fr/tags.json', 'utf8'),
)
const ignored = new Set(_ignorer)

const entries = []
for (const id of Object.keys(fr).sort()) {
  const { meta } = await import(pathToFileURL(PIECES + id + '.js').href)
  if (!KEEP.has(meta.category) || EXCLUDE.has(id))
    throw new Error(`${id} ne devrait pas être traduite`)
  const tags = meta.tags.filter((t: string) => !ignored.has(t))
  entries.push({
    id,
    name: fr[id][0],
    note: fr[id][1],
    tags: tags.map((t: string) => tagFr[t] ?? t.replace(/-/g, ' ')),
    en: [meta.name, ...tags.map((t: string) => t.replace(/-/g, ' '))].join(' ').toLowerCase(),
    cat: meta.category,
  })
}

mkdirSync('public/index', { recursive: true })
writeFileSync('public/index/pieces.json', JSON.stringify(entries))
writeFileSync(
  'src/engine/loaders.gen.ts',
  '// Généré par scripts/build-index.ts, ne pas modifier.\nexport const loaders: Record<string, () => Promise<unknown>> = {\n' +
    entries
      .map((e) => `  '${e.id}': () => import('ascii-magic-art/pieces/${e.id}.js'),`)
      .join('\n') +
    '\n}\n',
)
console.log(`${entries.length} pièces indexées`)

if (!process.argv.includes('--embed')) {
  // Les vecteurs sont rangés dans l'ordre des pièces : une pièce ajoutée ou retirée les décale tous.
  let size = 0
  try {
    size = readFileSync('public/index/embeddings.bin').length
  } catch {
    // pas encore générés
  }
  if (size !== entries.length * DIM)
    throw new Error('embeddings.bin ne correspond plus aux pièces : relancer avec --embed')
} else {
  const { pipeline } = await import('@huggingface/transformers')
  const embed = await pipeline('feature-extraction', MODEL, { dtype: 'q8' })
  const encode = async (texts: string[]) => {
    const out = new Int8Array(texts.length * DIM)
    for (const [i, t] of texts.entries()) {
      const v = await embed(t, { pooling: 'mean', normalize: true })
      // Vecteurs normés : composantes dans [-1, 1], ×127 tient dans un octet sans perte notable.
      for (let k = 0; k < DIM; k++) out[i * DIM + k] = Math.round((v.data as Float32Array)[k] * 127)
    }
    return out
  }
  writeFileSync('public/index/embeddings.bin', await encode(entries.map(passage)))
  // Vecteurs des requêtes test : Vitest mesure la recherche hybride sans charger le modèle.
  writeFileSync('src/search/fixtures.vec.bin', await encode(FIXTURES.map((f) => query(f.q))))
  writeFileSync('src/search/heldout.vec.bin', await encode(HELDOUT.map((f) => query(f.q))))
  console.log('embeddings écrits')
}
