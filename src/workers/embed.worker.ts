// Web worker : charge le modèle d'embeddings (mis en cache par le navigateur) et vectorise les requêtes.
import { pipeline, type FeatureExtractionPipeline } from '@huggingface/transformers'
import { MODEL, query } from '../search/model.ts'

export type ToWorker = { type: 'load' } | { type: 'embed'; id: number; text: string }
export type FromWorker =
  | { type: 'progress'; loaded: number; total: number }
  | { type: 'ready' }
  | { type: 'error'; message: string }
  | { type: 'vector'; id: number; data: Float32Array }

const post = (m: FromWorker) => postMessage(m)
let embed: Promise<FeatureExtractionPipeline> | null = null

// Octets reçus et attendus, fichier par fichier : la barre reflète le vrai téléchargement.
const files = new Map<string, { loaded: number; total: number }>()

onmessage = async ({ data }: MessageEvent<ToWorker>) => {
  try {
    if (data.type === 'load' && !embed) {
      embed = pipeline('feature-extraction', MODEL, {
        dtype: 'q8',
        progress_callback: (p) => {
          if (p.status !== 'progress') return
          files.set(p.file, { loaded: p.loaded, total: p.total })
          let loaded = 0
          let total = 0
          for (const f of files.values()) {
            loaded += f.loaded
            total += f.total
          }
          post({ type: 'progress', loaded, total })
        },
      })
      await embed
      post({ type: 'ready' })
    }
    if (data.type === 'embed' && embed) {
      const out = await (await embed)(query(data.text), { pooling: 'mean', normalize: true })
      post({ type: 'vector', id: data.id, data: out.data as Float32Array })
    }
  } catch (e) {
    embed = null
    post({ type: 'error', message: e instanceof Error ? e.message : String(e) })
  }
}
