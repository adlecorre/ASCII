import { combine, semanticScores } from '../search/hybrid.ts'
import { indexPieces, searchKeywords, type Hit } from '../search/keywords.ts'
import type { Piece } from '../search/model.ts'
import { extractOptions, type Options } from '../search/options.ts'
import type { FromWorker, ToWorker } from '../workers/embed.worker.ts'

type ModelStatus = 'idle' | 'saveData' | 'loading' | 'ready' | 'error'

export class Searcher {
  pieces = $state<Piece[]>([])
  model = $state({ status: 'idle' as ModelStatus, loaded: 0, total: 0 })
  // Remplacée d'un bloc au chargement : $state.raw suffit, pas besoin d'une Map réactive.
  byId = $state.raw(new Map<string, Piece>()) // eslint-disable-line svelte/prefer-svelte-reactivity
  #index = indexPieces([])
  #vectors: Int8Array | null = null
  #worker: Worker | null = null
  #pending = new Map<number, (v: Float32Array) => void>() // eslint-disable-line svelte/prefer-svelte-reactivity -- interne, pas affiché
  #seq = 0

  async init() {
    const base = import.meta.env.BASE_URL
    const [pieces, vectors] = await Promise.all([
      fetch(`${base}index/pieces.json`).then((r) => r.json() as Promise<Piece[]>),
      fetch(`${base}index/embeddings.bin`).then((r) => r.arrayBuffer()),
    ])
    this.byId = new Map(pieces.map((p) => [p.id, p])) // eslint-disable-line svelte/prefer-svelte-reactivity
    this.#index = indexPieces(pieces)
    this.#vectors = new Int8Array(vectors)
    this.pieces = pieces
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
    if (saveData) this.model.status = 'saveData'
    else this.loadModel()
  }

  loadModel() {
    if (this.#worker) return
    this.model.status = 'loading'
    const w = new Worker(new URL('../workers/embed.worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data.type === 'progress')
        Object.assign(this.model, { loaded: data.loaded, total: data.total })
      if (data.type === 'ready') this.model.status = 'ready'
      if (data.type === 'error') this.model.status = 'error'
      if (data.type === 'vector') {
        this.#pending.get(data.id)?.(data.data)
        this.#pending.delete(data.id)
      }
    }
    w.postMessage({ type: 'load' } satisfies ToWorker)
    this.#worker = w
  }

  #embed(text: string): Promise<Float32Array> {
    const id = ++this.#seq
    return new Promise((ok) => {
      this.#pending.set(id, ok)
      this.#worker!.postMessage({ type: 'embed', id, text } satisfies ToWorker)
    })
  }

  /** Mots-clés tout de suite ; si le modèle est prêt, mélange avec la similarité de sens. */
  async search(text: string): Promise<{ hits: Hit[]; options: Options }> {
    const { query, options } = extractOptions(text)
    const kw = searchKeywords(this.#index, query)
    if (!query || this.model.status !== 'ready' || !this.#vectors) return { hits: kw, options }
    const sem = semanticScores(this.#vectors, await this.#embed(query))
    return { hits: combine([...this.byId.keys()], kw, sem), options }
  }
}
