export type Palette = Record<string, string>
export type Frame = string | { text: string; color: string; palette?: Palette }
export type Draw = (t: number) => Frame

export interface Meta {
  name: string
  category: string
  tags: string[]
  cols: number
  rows: number
  fps: number
  cell?: 'square'
  look?: string
  palette?: Palette
}

export interface PieceModule {
  meta: Meta
  default: () => Draw
}

/** Réglages de rendu passés au runtime (clé de LOOKS). */
export interface Look {
  look?: string
  mono?: boolean
  lift?: boolean
}
