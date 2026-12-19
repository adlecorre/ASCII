// Expressions qui règlent une retouche au lieu de servir à la recherche.
// Clés de look : celles de LOOKS dans ascii-magic-art/runtime/glyphs.js.
const LOOK_WORDS: [RegExp, string][] = [
  [/\b(en |style |fa[cç]on )?(points|pointill[ée]s?|demi-teinte)\b/i, 'dots'],
  [/\b(en |style |fa[cç]on )ascii\b/i, 'ascii'],
  [/\b(en |style |fa[cç]on )?(binaire|0 et 1|z[ée]ros? et uns?)\b/i, 'binary'],
  [/\b(en |style |fa[cç]on )?(blocs|pav[ée]s)\b/i, 'blocks'],
  [/\b(en |style |fa[cç]on )?chiffres\b/i, 'numbers'],
  [/\ben lettres\b/i, 'letters'],
  [/\ben carr[ée]s\b/i, 'squares'],
  [/\ben (lignes|traits)\b/i, 'lines'],
  [/\b(en |style |fa[cç]on )?(tram[ée]e?|dither)\b/i, 'dither'],
  [/\b(en |version )?originale?\b/i, 'original'],
]

export interface Options {
  look?: string
}

/** Retire de la phrase les expressions d'options et renvoie les réglages trouvés. */
export function extractOptions(q: string): { query: string; options: Options } {
  const options: Options = {}
  for (const [re, look] of LOOK_WORDS) {
    if (options.look || !re.test(q)) continue
    options.look = look
    q = q.replace(re, ' ')
  }
  return { query: q.replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, ''), options }
}
