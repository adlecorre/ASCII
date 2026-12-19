// Types minimaux pour les modules JS sans déclarations que le moteur utilise.

declare module 'ascii-magic-art/pieces/*.js' {
  export const meta: import('./types.ts').Meta
  const create: () => import('./types.ts').Draw
  export default create
}

declare module 'ascii-magic-art/runtime/player.js' {
  import type { Frame, Look, PieceModule } from './types.ts'
  export function play(
    pre: HTMLElement,
    mod: PieceModule,
    opts?: {
      look?: Look
      still?: boolean
      speed?: number
      maxFps?: number
      onFrame?: (f: Frame, t: number) => void
    },
  ): () => void
  export function frameText(f: Frame): string
}

declare module 'ascii-magic-art/runtime/glyphs.js' {
  import type { Frame, Look, Palette } from './types.ts'
  export const LOOKS: Record<string, { label: string; chars: string | null }>
  export function restyle(frame: Frame, palette: Palette | undefined, opts: Look): Frame
}

declare module 'ascii-magic-art/runtime/canvas.js' {
  import type { Frame, Look, Meta, Palette } from './types.ts'
  export const CELL_W: number
  export function cellAspect(meta: Meta): number
  export function renderMode(meta: Meta, look?: Look): 'text' | 'circle' | 'square' | 'dither'
  export function renderTo(
    canvas: HTMLCanvasElement,
    frame: Frame,
    palette: Palette | undefined,
    opts: {
      width: number
      height: number
      bg?: string
      fit?: 'contain' | 'cover'
      margin?: number
      meta?: Meta
      look?: Look
    },
  ): HTMLCanvasElement
}

declare module 'gifenc' {
  type Palette = number[][]
  export function GIFEncoder(): {
    writeFrame(
      index: Uint8Array,
      w: number,
      h: number,
      opts?: { palette?: Palette; delay?: number },
    ): void
    finish(): void
    bytes(): Uint8Array
  }
  export function quantize(rgba: Uint8ClampedArray, maxColors: number): Palette
  export function applyPalette(rgba: Uint8ClampedArray, palette: Palette): Uint8Array
}
