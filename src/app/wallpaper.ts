// Photo de fond du mode Aero, à choisir parmi les photos libres de droits (CC0, Unsplash, Pexels…).
// Déposer les fichiers dans public/wallpaper/ (WebP, ≈2560 px en paysage, une version portrait),
// puis remplir l'objet. Tant qu'il vaut null, un dégradé ciel et colline dessiné en CSS la remplace.
export const WALLPAPER: {
  landscape: string // ex. 'wallpaper/paysage.webp'
  portrait: string
  credit: string // ex. 'Photo : Prénom Nom, Unsplash'
  href: string // page de la photo, pour la licence
} | null = null
