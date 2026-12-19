# Atelier ASCII

Décris une scène en quelques mots (« une cabane sous les aurores, il neige ») : l'atelier trouve
l'animation ASCII la plus proche parmi 286 pièces, te laisse changer son jeu de caractères,
l'exporter en texte, PNG ou GIF, la partager par lien et la garder en favori.

Rien n'est généré par IA : le site **cherche** et **remixe**. Tout tourne dans le navigateur,
sans serveur ni compte.

→ **https://adlecorre.github.io/ASCII/**

## Comment ça marche

```
phrase ──► dictionnaire d'options ──► mots-clés FR/EN ──┐
            (« en points » → look)    (immédiat)        ├─► 1 résultat + 4 alternatives
                                      sens (e5, worker) ┘
```

1. **Options** : certains mots règlent une retouche au lieu de servir à la recherche
   (« en points », « binaire », « en blocs »…) et sont retirés de la requête.
2. **Mots-clés** : index pondéré (nom > tags > description), synonymes, préfixes. Répond dès la
   première frappe.
3. **Sens** : le modèle multilingue `multilingual-e5-small` (quantifié, 118 Mo) tourne dans un
   web worker. Les vecteurs des pièces sont précalculés au build (110 Ko en int8) ; seul celui de
   la requête est calculé à la volée. Tant que le modèle se télécharge, les mots-clés font le
   travail, avec une barre de progression en octets réels.
4. **Mélange** : 35 % mots-clés, 65 % sens, réglé sur un jeu de requêtes test.

La qualité est mesurée par Vitest (`src/search/fixtures.ts`) sur deux jeux de requêtes :

| Méthode         | 25 requêtes de réglage | 15 requêtes de contrôle |
| --------------- | ---------------------- | ----------------------- |
| Mots-clés seuls | 24 / 25                | 11 / 15                 |
| Hybride         | 24 / 25                | 12 / 15                 |

Les requêtes de réglage ont servi à choisir les poids et les synonymes : leur score est optimiste.
Les requêtes de contrôle ont été écrites ensuite et ne servent jamais à régler quoi que ce soit ;
c'est le chiffre à retenir (bonne réponse en tête 4 fois sur 5).

Le modèle a été choisi après comparaison avec `paraphrase-multilingual-MiniLM-L12-v2` (même
taille, 20 / 25) : `node scripts/eval-models.ts`.

## Architecture

```
src/
  app/        interface Svelte 5 (fenêtres, barre des tâches, dialogues)
  engine/     chargement à la demande, rendu, exports — indépendant de Svelte
  search/     mots-clés, options, mélange hybride, requêtes test
  workers/    worker du modèle d'embeddings
  storage/    favoris IndexedDB, import/export JSON
  share/      état de l'œuvre ⇄ fragment d'URL
  i18n/       chaînes FR
scripts/
  build-index.ts   métadonnées FR + embeddings + table des imports dynamiques
  eval-models.ts   comparaison des modèles candidats
  fr/              traductions relues (titres, descriptions, tags)
public/index/      index généré (servi tel quel)
```

Quelques choix :

- **Pas de SvelteKit** : un seul écran, pas de routage serveur. Svelte 5 (runes) + Vite + TypeScript.
- **Une pièce = un chunk** : `build-index.ts` génère une table d'`import()` explicite, si bien que
  Vite découpe chaque pièce et que seules celles affichées sont téléchargées.
- **Le moteur s'appuie sur le runtime d'ascii-magic-art** (`play`, `restyle`, `renderTo`) : il
  ajoute l'ajustement à la fenêtre, la limite de FPS sur mobile et les exports, sans le réécrire.
- **Entrées extérieures validées** : un lien de partage ou un fichier de favoris importé ne peut
  désigner qu'une pièce et un look connus.
- **Aucune ressource tierce au chargement** : polices et moteur WASM sont servis avec le site.
  Seul le modèle vient de Hugging Face, puis reste en cache.

## Accessibilité et sobriété

Mouvement réduit respecté (image fixe, animation au clic), animation en pause hors écran ou onglet
caché, 30 FPS max sur écran tactile, vrais boutons et labels, focus visible, dialogues natifs.
Mode sobre par défaut ; le mode Aero est un choix mémorisé localement. Pas de cookies, pas de
mesure d'audience.

## Développer

```sh
npm install
npm run dev              # http://localhost:5173/ASCII/
npm test                 # logique pure + qualité de recherche
npm run lint && npm run check
npm run index            # régénère l'index après une modification de scripts/fr/
npm run index -- --embed # … et les embeddings (télécharge le modèle, ~1 min)
```

Chaque push sur `main` est testé puis déployé sur GitHub Pages par GitHub Actions.

## Crédits

- Animations : [ASCII Magic](https://www.ascii-magic.com/ascii), paquet `ascii-magic-art`, licence
  MIT. Trois pièces sont exclues : `ocean-sunset` et `starry-ridge` (licence Unsplash, voir leur
  NOTICE) et `temple-sunset` (tirée d'une photo dont la source n'est pas créditée).
- Modèle : [intfloat/multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small)
  (MIT), version ONNX de Xenova, via Transformers.js (Apache 2.0).
- Polices Nunito et JetBrains Mono (OFL), export GIF avec gifenc (MIT).
