// Toutes les chaînes de l'interface. Pour l'anglais : un en.ts de même forme.
export const fr = {
  site: 'Atelier ASCII',
  search: {
    title: 'recherche',
    label: 'Décris une scène',
    placeholder: 'une cabane sous les aurores, il neige',
    submit: 'Trouver',
    empty: 'Rien de proche. Essaie d’autres mots : un lieu, un moment, une météo…',
    modelLoading: (loaded: string, total: string) =>
      `Recherche par le sens : ${loaded} sur ${total} Mo`,
    modelStart: 'Préparation de la recherche par le sens…',
    modelReady: 'Recherche par le sens prête',
    modelError: 'Recherche par le sens indisponible, les mots-clés prennent le relais.',
    modelSaveData: 'Économie de données active : recherche par mots-clés seulement.',
    modelEnable: 'Activer la recherche par le sens (≈ 135 Mo)',
  },
  match: (score: number) =>
    score >= 0.55 ? 'très proche' : score >= 0.35 ? 'proche' : 'approchant',
  art: {
    loading: 'Chargement…',
    error: 'Cette pièce n’a pas pu être chargée.',
    play: 'Lancer l’animation',
    copy: 'Copier le texte',
    copied: 'Copié',
    png: 'PNG',
    gif: 'GIF',
    gifProgress: (p: number) => `GIF ${Math.round(p * 100)} %`,
    share: 'Partager',
    shared: 'Lien copié',
    fullscreen: 'Plein écran',
    favorite: 'Ajouter aux favoris',
    unfavorite: 'Retirer des favoris',
    label: (name: string) => `Animation ASCII : ${name}`,
  },
  edits: {
    title: 'Retouches',
    charset: 'Caractères',
    // Libellés FR des clés de LOOKS (ascii-magic-art/runtime/glyphs.js).
    looks: {
      original: 'Original',
      ascii: 'ASCII',
      dots: 'Points',
      binary: 'Binaire',
      blocks: 'Blocs',
      dense: 'ASCII dense',
      numbers: 'Chiffres',
      letters: 'Lettres',
      squares: 'Carrés',
      lines: 'Lignes',
      dither: 'Tramé',
    } as Record<string, string>,
  },
  alternatives: 'Autres pistes',
  taskbar: {
    start: 'atelier',
    random: 'Au hasard',
    favorites: 'Favoris',
    credits: 'Crédits',
    aero: 'Mode Aero',
  },
  favorites: {
    title: 'Favoris',
    empty: 'Aucun favori pour l’instant. L’étoile ☆ de la fenêtre d’art en ajoute un.',
    open: 'Ouvrir',
    remove: 'Retirer',
    export: 'Exporter (JSON)',
    import: 'Importer un fichier',
    imported: (n: number) =>
      n
        ? `${n} favori${n > 1 ? 's' : ''} importé${n > 1 ? 's' : ''}`
        : 'Rien de nouveau à importer',
    note: 'Les favoris restent dans ce navigateur. Exporte-les pour ne rien perdre.',
  },
  close: 'Fermer',
}
