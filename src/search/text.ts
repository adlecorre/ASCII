const STOP = new Set(
  (
    'le la les l un une des du de d au aux a à et ou en dans sur sous avec sans par pour qui que qu ' +
    'il elle ils elles on je tu nous vous se s y ce cet cette ces son sa ses leur leurs est sont ' +
    'the a an of in on at with and or to by from is are'
  ).split(' '),
)

/** Minuscules, sans accents, sans mots vides, pluriels simples ramenés au singulier. */
export function tokens(s: string): string[] {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w))
    .map((w) => (w.length > 3 && /[sx]$/.test(w) ? w.slice(0, -1) : w))
}
