// Moteur indépendant de Svelte : charge une pièce, la joue dans un élément, exporte la frame courante.
import { CELL_W, cellAspect, renderMode, renderTo } from 'ascii-magic-art/runtime/canvas.js'
import { restyle } from 'ascii-magic-art/runtime/glyphs.js'
import { frameText, play } from 'ascii-magic-art/runtime/player.js'
import { GIFEncoder, applyPalette, quantize } from 'gifenc'
import { loaders } from './loaders.gen.ts'
import type { Frame, Look, PieceModule } from './types.ts'

export const BG = '#0b0d12'

export function loadPiece(id: string): Promise<PieceModule> {
  const load = loaders[id]
  if (!load) return Promise.reject(new Error(`pièce inconnue : ${id}`))
  return load() as Promise<PieceModule>
}

const toLook = (look: string): Look => (look === 'original' ? {} : { look })

export interface Player {
  stop(): void
  /** La frame affichée, en texte brut sans couleurs. */
  text(): string
  /** La frame affichée, en PNG sur fond sombre. */
  png(): Promise<Blob>
}

/**
 * Joue une pièce dans host, à la plus grande taille qui tient dans l'élément.
 * still : affiche une image fixe (prefers-reduced-motion) ; l'appelant relance avec still=false au clic.
 */
export function mount(
  host: HTMLElement,
  mod: PieceModule,
  opts: { look: string; still: boolean },
): Player {
  const { meta } = mod
  const look = toLook(opts.look)
  host.replaceChildren()
  const pre = document.createElement('pre')
  pre.setAttribute('aria-hidden', 'true')
  pre.style.cssText = 'margin:0;line-height:1;letter-spacing:0;white-space:pre'
  host.append(pre)

  const fit = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    const px = Math.min(w / (meta.cols * CELL_W), h / (meta.rows * CELL_W * cellAspect(meta)))
    pre.style.fontSize = `${Math.max(1, Math.floor(px * 100) / 100)}px`
  }
  fit()
  const ro = new ResizeObserver(fit)
  ro.observe(host)

  let last: Frame = ''
  const coarse = matchMedia('(pointer: coarse)').matches
  const stopPlay = play(pre, mod, {
    look,
    still: opts.still,
    maxFps: coarse ? 30 : undefined, // mobile : moins de calcul, moins de batterie
    onFrame: (f) => (last = f),
  })

  return {
    stop() {
      stopPlay()
      ro.disconnect()
    },
    text() {
      // Les looks dessinés en formes (points, carrés) n'ont pas de texte : on reconvertit la frame.
      if (renderMode(meta, look) === 'text') return frameText(last)
      return frameText(restyle(last, meta.palette, { look: look.look ?? meta.look, mono: true }))
    },
    png() {
      const src = host.querySelector('canvas')!
      const c = document.createElement('canvas')
      c.width = src.width
      c.height = src.height
      const ctx = c.getContext('2d')!
      ctx.fillStyle = BG
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.drawImage(src, 0, 0)
      return new Promise((ok, ko) =>
        c.toBlob((b) => (b ? ok(b) : ko(new Error('PNG impossible'))), 'image/png'),
      )
    },
  }
}

/** Rend une boucle courte image par image en GIF (rendu indépendant de l'affichage). */
export async function gif(
  mod: PieceModule,
  lookKey: string,
  {
    seconds = 3,
    width = 480,
    onProgress,
  }: { seconds?: number; width?: number; onProgress?: (p: number) => void } = {},
): Promise<Blob> {
  const { meta } = mod
  const draw = mod.default()
  const fps = Math.min(meta.fps, 12)
  const frames = Math.round(seconds * fps)
  const height = Math.round((width * meta.rows * cellAspect(meta)) / meta.cols)
  const canvas = document.createElement('canvas')
  const enc = GIFEncoder()
  for (let i = 0; i < frames; i++) {
    renderTo(canvas, draw(i / fps), meta.palette, {
      width,
      height,
      bg: BG,
      margin: 0,
      meta,
      look: toLook(lookKey),
    })
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height)
    const palette = quantize(data, 256)
    enc.writeFrame(applyPalette(data, palette), width, height, { palette, delay: 1000 / fps })
    onProgress?.((i + 1) / frames)
    await new Promise((r) => setTimeout(r)) // rend la main à l'interface entre deux images
  }
  enc.finish()
  return new Blob([enc.bytes() as BlobPart], { type: 'image/gif' })
}
