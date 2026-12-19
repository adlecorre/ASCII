// Compare les modèles candidats sur les requêtes test : succès en tête et dans les 5 premiers.
// Usage : node scripts/eval-models.ts
import { readFileSync } from 'node:fs'
import { pipeline } from '@huggingface/transformers'
import { FIXTURES } from '../src/search/fixtures.ts'
import type { Piece } from '../src/search/model.ts'

const pieces: Piece[] = JSON.parse(readFileSync('public/index/pieces.json', 'utf8'))
const text = (p: Piece) => `${p.name}. ${p.note} ${p.tags.join(', ')}`
const CANDIDATES = [
  { model: 'Xenova/multilingual-e5-small', q: 'query: ', p: 'passage: ' },
  { model: 'Xenova/paraphrase-multilingual-MiniLM-L12-v2', q: '', p: '' },
]

for (const c of CANDIDATES) {
  const t0 = Date.now()
  const embed = await pipeline('feature-extraction', c.model, { dtype: 'q8' })
  const vec = async (s: string) =>
    (await embed(s, { pooling: 'mean', normalize: true })).data as Float32Array
  const P = []
  for (const p of pieces) P.push(await vec(c.p + text(p)))
  let top1 = 0,
    top5 = 0
  for (const f of FIXTURES) {
    const q = await vec(c.q + f.q)
    const ranked = P.map((v, i) => ({
      id: pieces[i].id,
      s: v.reduce((a, x, k) => a + x * q[k], 0),
    })).sort((a, b) => b.s - a.s)
    if (f.ok.includes(ranked[0].id)) top1++
    if (ranked.slice(0, 5).some((r) => f.ok.includes(r.id))) top5++
    else console.log('  raté :', f.q, '→', ranked[0].id)
  }
  console.log(
    `${c.model} : tête ${top1}/${FIXTURES.length}, top 5 ${top5}/${FIXTURES.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s`,
  )
}
