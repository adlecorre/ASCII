import { describe, expect, it } from 'vitest'
import { loaders } from './loaders.gen.ts'
import type { PieceModule } from './types.ts'

describe('catalogue', () => {
  it('n’embarque pas les pièces exclues pour raison de licence', () => {
    for (const id of ['ocean-sunset', 'starry-ridge', 'temple-sunset'])
      expect(loaders[id]).toBeUndefined()
  })
  it('charge chaque pièce retenue et sait la dessiner', async () => {
    for (const [id, load] of Object.entries(loaders)) {
      const mod = (await load()) as PieceModule
      expect(mod.meta.cols, id).toBeGreaterThan(0)
      expect(mod.default()(0), id).toBeTruthy()
    }
  }, 60_000)
})
