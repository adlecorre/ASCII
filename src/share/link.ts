/** Ce qu'il faut pour redonner exactement la même œuvre. */
export interface WorkState {
  id: string
  look: string
}

/** État → fragment d'URL (#p=…&l=…). Le look par défaut n'est pas écrit, pour des liens courts. */
export function encodeState(s: WorkState): string {
  const p = new URLSearchParams({ p: s.id })
  if (s.look !== 'original') p.set('l', s.look)
  return `#${p}`
}

/** Fragment d'URL → état, ou null si la pièce ou le look ne sont pas connus (lien abîmé ou forgé). */
export function decodeState(hash: string, ids: Set<string>, looks: Set<string>): WorkState | null {
  const p = new URLSearchParams(hash.replace(/^#/, ''))
  const id = p.get('p') ?? ''
  const look = p.get('l') ?? 'original'
  return ids.has(id) && looks.has(look) ? { id, look } : null
}
