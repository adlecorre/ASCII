// Requêtes test : chaque requête liste les pièces acceptables comme résultat principal.
export const FIXTURES: { q: string; ok: string[] }[] = [
  { q: 'une cabane sous les aurores, il neige', ok: ['aurora-cabin-snowfall', 'snowy-cabin'] },
  {
    q: 'des montgolfières au lever du soleil',
    ok: ['balloon-valley-sunrise', 'fairy-chimney-balloons'],
  },
  { q: 'un phare la nuit', ok: ['cliff-lighthouse-night', 'lighthouse-storm'] },
  { q: 'des cerisiers en fleurs au bord de l’eau', ok: ['cherry-blossom-river'] },
  { q: 'un chat qui dort', ok: ['sleeping-cat'] },
  { q: 'les pyramides d’Égypte', ok: ['giza-pyramids-sunset'] },
  { q: 'la tour Eiffel au crépuscule', ok: ['paris-rooftops-dusk', 'paris-rooftops'] },
  { q: 'un trou noir', ok: ['black-hole'] },
  { q: 'des méduses qui brillent dans le noir', ok: ['jellyfish'] },
  { q: 'une ville sous la pluie avec des néons', ok: ['neon-city-rain', 'cyberpunk-alley'] },
  { q: 'un feu de camp sous les étoiles', ok: ['campfire-under-stars', 'campfire'] },
  { q: 'un cube qui tourne', ok: ['rotating-cube'] },
  { q: 'une baleine dans l’océan', ok: ['swimming-whale'] },
  { q: 'tempête avec des éclairs', ok: ['lightning-storm', 'lighthouse-storm'] },
  { q: 'un volcan en éruption', ok: ['volcano-eruption', 'lava-meets-ocean'] },
  { q: 'fractale de Mandelbrot', ok: ['mandelbrot-zoom'] },
  {
    q: 'coucher de soleil rétro années 80',
    ok: ['retro-synth-sunset', 'synthwave-grid', 'vaporwave-sun'],
  },
  { q: 'un renard dans la neige', ok: ['snow-fox-trot'] },
  { q: 'des planètes qui tournent autour du soleil', ok: ['orbiting-planets'] },
  { q: 'un aquarium avec des poissons rouges', ok: ['goldfish-tank'] },
  { q: 'un train à vapeur dans les montagnes', ok: ['viaduct-steam-train', 'train-at-dusk'] },
  { q: 'des dunes dans le désert', ok: ['desert-dunes', 'camel-caravan-dusk'] },
  // Formulations sans mot exact de l'index : c'est là que la recherche sémantique doit aider.
  { q: 'un endroit paisible pour méditer', ok: ['bonsai-tree', 'koi-pond-ripples'] },
  {
    q: 'il fait très froid au pôle nord',
    ok: ['arctic-icebergs', 'northern-lights', 'penguin-waddle-slide'],
  },
  { q: 'voyage vers les étoiles à toute vitesse', ok: ['hyperspace-jump', 'starfield-warp'] },
]

// Requêtes de contrôle, écrites après le réglage et jamais utilisées pour régler poids ou synonymes :
// leur score mesure honnêtement la recherche sur des formulations nouvelles. Ne pas régler dessus.
export const HELDOUT: { q: string; ok: string[] }[] = [
  {
    q: 'des éléphants qui boivent dans la savane',
    ok: ['elephants-at-waterhole', 'savanna-sunset'],
  },
  { q: 'Venise et ses gondoles', ok: ['venice-gondola-canal', 'canal-golden-hour'] },
  { q: 'une tornade dans la plaine', ok: ['tornado'] },
  { q: 'les toits de Paris', ok: ['paris-rooftops', 'paris-rooftops-dusk'] },
  { q: 'un astronaute qui flotte dans l’espace', ok: ['tethered-astronaut'] },
  { q: 'un champ de tulipes avec un moulin', ok: ['tulip-fields-windmill'] },
  { q: 'des lanternes qui s’envolent sur la rivière', ok: ['river-lantern-festival'] },
  { q: 'une pieuvre au fond de la mer', ok: ['octopus', 'underwater-reef'] },
  { q: 'la pluie qui coule sur une vitre', ok: ['rainy-window'] },
  { q: 'des chiffres verts qui tombent comme dans un film de hackers', ok: ['matrix-rain'] },
  { q: 'un hibou sur une branche', ok: ['owl-blink'] },
  { q: 'Londres et son bus rouge', ok: ['thames-clock-tower', 'tower-bridge-lift'] },
  {
    q: 'une soirée d’été au bord de l’eau',
    ok: ['fireflies', 'stilt-village-sunset', 'ripple-pond'],
  },
  {
    q: 'quelque chose de mathématique et hypnotique',
    ok: [
      'mandelbrot-zoom',
      'julia-set',
      'kaleidoscope',
      'clifford-attractor',
      'lorenz-attractor',
      'spirograph',
    ],
  },
  {
    q: 'une ambiance de fin du monde',
    ok: ['volcano-eruption', 'lava-meets-ocean', 'lightning-storm', 'tornado'],
  },
]
