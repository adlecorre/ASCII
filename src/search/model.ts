// Partagé entre le script d'index (Node) et le worker (navigateur) : même modèle, mêmes préfixes.
export interface Piece {
  id: string
  name: string
  note: string
  tags: string[]
  en: string
  cat: string
}

export const MODEL = 'Xenova/multilingual-e5-small'
export const DIM = 384

// e5 attend ces préfixes, sinon la similarité se dégrade.
export const passage = (p: Piece) => `passage: ${p.name}. ${p.note} ${p.tags.join(', ')}`
export const query = (q: string) => `query: ${q}`
