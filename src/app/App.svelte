<script lang="ts">
  import { LOOKS } from 'ascii-magic-art/runtime/glyphs.js'
  import { onMount } from 'svelte'
  import { gif, type Player } from '../engine/player.ts'
  import type { PieceModule } from '../engine/types.ts'
  import { fr } from '../i18n/fr.ts'
  import type { Hit } from '../search/keywords.ts'
  import { decodeState, encodeState, type WorkState } from '../share/link.ts'
  import {
    addFavorite,
    listFavorites,
    removeFavorite,
    type Favorite,
  } from '../storage/favorites.ts'
  import ArtView from './ArtView.svelte'
  import Credits from './Credits.svelte'
  import { download, fileName } from './download.ts'
  import Favorites from './Favorites.svelte'
  import { Searcher } from './searcher.svelte.ts'
  import Thumb from './Thumb.svelte'
  import { WALLPAPER } from './wallpaper.ts'
  import Window from './Window.svelte'

  const DEFAULT = 'aurora-cabin-snowfall'
  // Ordre d'affichage des jeux de caractères : les plus parlants d'abord, puis le reste de LOOKS.
  const LOOK_KEYS = [
    ...new Set(['original', 'ascii', 'dots', 'binary', 'blocks', ...Object.keys(LOOKS)]),
  ].filter((k) => k in LOOKS && k in fr.edits.looks)
  const lookSet = new Set(LOOK_KEYS)

  const searcher = new Searcher()
  let current = $state<WorkState>({ id: DEFAULT, look: 'original' })
  let query = $state('')
  let results = $state<Hit[]>([])
  let matched = $state<number | null>(null)
  let noResult = $state(false)
  let suggestions = $state<string[]>([])
  let player = $state<Player | null>(null)
  let mod = $state<PieceModule | null>(null)
  let gifProgress = $state<number | null>(null)
  let notice = $state('')
  let favorites = $state<Favorite[]>([])
  let showFavorites = $state(false)
  let showCredits = $state(false)
  let aero = $state(localStorage.getItem('atelier-aero') === '1')
  let clock = $state('')
  let ready = $state(false)
  let input: HTMLInputElement
  let stage: HTMLDivElement

  const piece = $derived(searcher.byId.get(current.id))
  const title = $derived(piece ? fileName(piece.name) : '')
  const isFavorite = $derived(favorites.some((f) => f.id === current.id && f.look === current.look))
  const alternatives = $derived(
    (results.length ? results.map((h) => h.id) : suggestions)
      .filter((id) => id !== current.id)
      .slice(0, 4)
      .flatMap((id) => searcher.byId.get(id) ?? []),
  )

  $effect(() => {
    const root = document.documentElement
    root.classList.toggle('aero', aero)
    if (WALLPAPER) {
      root.classList.add('photo')
      root.style.setProperty(
        '--wp-landscape',
        `url('${import.meta.env.BASE_URL}${WALLPAPER.landscape}')`,
      )
      root.style.setProperty(
        '--wp-portrait',
        `url('${import.meta.env.BASE_URL}${WALLPAPER.portrait}')`,
      )
    }
    localStorage.setItem('atelier-aero', aero ? '1' : '0')
  })
  // L'URL suit l'œuvre affichée : copier la barre d'adresse suffit pour partager.
  $effect(() => {
    if (ready) history.replaceState(null, '', encodeState(current))
  })

  onMount(() => {
    input.focus()
    const tick = () =>
      (clock = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }))
    tick()
    const timer = setInterval(tick, 15_000)
    const initialHash = location.hash // lu avant que l'URL ne suive l'état
    const fromHash = (hash = location.hash) => {
      const s = decodeState(hash, new Set(searcher.byId.keys()), lookSet)
      if (s) current = s
    }
    searcher.init().then(() => {
      fromHash(initialHash)
      ready = true
      suggestions = shuffle(searcher.pieces.map((p) => p.id)).slice(0, 5)
    })
    refreshFavorites()
    const onHash = () => fromHash()
    addEventListener('hashchange', onHash)
    return () => {
      clearInterval(timer)
      removeEventListener('hashchange', onHash)
    }
  })

  function shuffle<T>(a: T[]): T[] {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }

  let seq = 0
  let debounce: ReturnType<typeof setTimeout>
  /** Pendant la frappe : les alternatives suivent. Entrée : le premier résultat devient l'œuvre. */
  async function run(commit: boolean) {
    const n = ++seq
    const { hits, options } = await searcher.search(query)
    if (n !== seq) return // une frappe plus récente a déjà répondu
    results = hits.slice(0, 5)
    if (!commit) return
    noResult = !!query.trim() && !hits.length
    if (hits.length) {
      current = { id: hits[0].id, look: options.look ?? current.look }
      matched = hits[0].score
    } else if (options.look) current = { ...current, look: options.look }
  }

  function pick(id: string) {
    current = { ...current, id }
    matched = null
  }

  function say(m: string) {
    notice = ''
    queueMicrotask(() => (notice = m)) // relu par les lecteurs d'écran même si le message se répète
    setTimeout(() => notice === m && (notice = ''), 2500)
  }

  async function refreshFavorites() {
    favorites = await listFavorites().catch(() => [])
  }

  async function toggleFavorite() {
    if (isFavorite) await removeFavorite(current)
    else await addFavorite({ ...current, added: Date.now() })
    refreshFavorites()
  }

  async function copyText() {
    if (!player) return
    await navigator.clipboard.writeText(player.text())
    say(fr.art.copied)
  }

  async function share() {
    await navigator.clipboard.writeText(location.href)
    say(fr.art.shared)
  }

  async function exportGif() {
    if (!mod || gifProgress !== null) return
    gifProgress = 0
    try {
      download(
        await gif(mod, current.look, { onProgress: (p) => (gifProgress = p) }),
        title.replace(/\.txt$/, '.gif'),
      )
    } finally {
      gifProgress = null
    }
  }
</script>

<div class="desktop">
  <header class="mobile-head">
    <h1>{fr.site}</h1>
    <!-- Sur téléphone l'interrupteur est ici ; une seule des deux copies est affichée (display: none). -->
    <label class="tray">
      <input type="checkbox" bind:checked={aero} />
      {fr.taskbar.aero}
    </label>
  </header>

  <Window title="{fr.site} · {fr.search.title}" class="search-win">
    <form
      class="search"
      role="search"
      onsubmit={(e) => {
        e.preventDefault()
        clearTimeout(debounce)
        run(true)
      }}
    >
      <label class="sr-only" for="q">{fr.search.label}</label>
      <input
        id="q"
        bind:this={input}
        bind:value={query}
        oninput={() => {
          clearTimeout(debounce)
          debounce = setTimeout(() => run(false), 150)
        }}
        placeholder={fr.search.placeholder}
        autocomplete="off"
        enterkeyhint="search"
      />
      <button class="primary" type="submit">{fr.search.submit}</button>
    </form>
    <p class="status" aria-live="polite">
      {#if noResult}
        {fr.search.empty}
      {:else if searcher.model.status === 'loading'}
        <!-- Depuis le cache, seuls quelques petits fichiers transitent : pas de barre pour si peu. -->
        {#if searcher.model.total > 5e6}
          <progress max={searcher.model.total} value={searcher.model.loaded}></progress>
          {fr.search.modelLoading(
            (searcher.model.loaded / 1e6).toFixed(0),
            (searcher.model.total / 1e6).toFixed(0),
          )}
        {:else}
          {fr.search.modelStart}
        {/if}
      {:else if searcher.model.status === 'ready'}
        {fr.search.modelReady}
      {:else if searcher.model.status === 'error'}
        {fr.search.modelError}
      {:else if searcher.model.status === 'saveData'}
        {fr.search.modelSaveData}
        <button class="flat" onclick={() => searcher.loadModel()}>{fr.search.modelEnable}</button>
      {/if}
    </p>
  </Window>

  <Window title={matched === null ? title : `${title} — ${fr.match(matched)}`} class="art-win">
    {#snippet actions()}
      <button class="flat" onclick={toggleFavorite} aria-pressed={isFavorite}>
        <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span>
        <span class="sr-only">{isFavorite ? fr.art.unfavorite : fr.art.favorite}</span>
      </button>
      <button class="flat" onclick={share}>{fr.art.share}</button>
      <button class="flat" onclick={copyText} disabled={!player}>{fr.art.copy}</button>
      <button
        class="flat"
        disabled={!player}
        onclick={async () =>
          player && download(await player.png(), title.replace(/\.txt$/, '.png'))}
      >
        {fr.art.png}
      </button>
      <button class="flat" onclick={exportGif} disabled={!mod || gifProgress !== null}>
        {gifProgress === null ? fr.art.gif : fr.art.gifProgress(gifProgress)}
      </button>
      <button class="flat" onclick={() => stage.requestFullscreen?.()}>{fr.art.fullscreen}</button>
    {/snippet}
    <div class="art" bind:this={stage}>
      {#if piece}
        <ArtView
          id={current.id}
          look={current.look}
          name={piece.name}
          onready={(p, m) => ((player = p), (mod = m))}
        />
      {/if}
    </div>
    <footer class="art-foot">
      <span>
        {fr.edits.looks[current.look]?.toLowerCase()} · {piece?.tags.slice(0, 2).join(' · ')}
      </span>
    </footer>
  </Window>

  <Window title={fr.edits.title} class="edits-win">
    <fieldset>
      <legend>{fr.edits.charset}</legend>
      <div class="chips">
        {#each LOOK_KEYS as k (k)}
          <button
            aria-pressed={current.look === k}
            onclick={() => (current = { ...current, look: k })}
          >
            {fr.edits.looks[k]}
          </button>
        {/each}
      </div>
    </fieldset>
  </Window>

  <nav class="alts" aria-label={fr.alternatives}>
    <h2 class="sr-only">{fr.alternatives}</h2>
    {#each alternatives as p (p.id)}
      <Thumb id={p.id} label={fileName(p.name)} onpick={() => pick(p.id)} />
    {/each}
  </nav>
</div>

<footer class="taskbar">
  <button class="start" onclick={() => input.focus()}>{fr.taskbar.start}</button>
  <button class="task" onclick={() => pick(shuffle(searcher.pieces.map((p) => p.id))[0])}>
    {fr.taskbar.random}
  </button>
  <button class="task" onclick={() => (showFavorites = true)}>{fr.taskbar.favorites}</button>
  <button class="task" onclick={() => (showCredits = true)}>{fr.taskbar.credits}</button>
  <label class="tray desk-only">
    <input type="checkbox" bind:checked={aero} />
    {fr.taskbar.aero}
  </label>
  <span class="clock">{clock}</span>
</footer>

<p class="sr-only" aria-live="polite">{notice}</p>
{#if notice}<p class="toast" aria-hidden="true">{notice}</p>{/if}

<Favorites
  bind:open={showFavorites}
  list={favorites}
  names={new Map(searcher.pieces.map((p) => [p.id, p.name]))}
  looks={lookSet}
  onopen={(s) => {
    current = { id: s.id, look: s.look }
    matched = null
    showFavorites = false
  }}
  onchange={refreshFavorites}
  onnotice={say}
/>
<Credits bind:open={showCredits} />

<style>
  .desktop {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(260px, 380px);
    grid-template-areas:
      'search search'
      'art edits'
      'art alts';
    grid-template-rows: auto auto 1fr;
    gap: 20px 24px;
    max-width: 1500px;
    margin: 0 auto;
    padding: 24px 24px 80px;
    min-height: 100dvh;
  }
  .mobile-head {
    display: none;
  }
  .desktop :global(.search-win) {
    grid-area: search;
    justify-self: center;
    width: min(100%, 1000px);
  }
  .desktop :global(.art-win) {
    grid-area: art;
  }
  .desktop :global(.edits-win) {
    grid-area: edits;
    align-self: start;
  }
  .alts {
    grid-area: alts;
    align-self: start;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .search {
    display: flex;
    gap: 12px;
    padding: 16px 16px 4px;
  }
  .search input {
    flex: 1;
    min-width: 0;
    font-size: clamp(17px, 2vw, 22px);
    padding: 12px 22px;
    border-radius: 999px;
    border: 1px solid var(--line);
    background: var(--field);
    color: var(--ink);
    box-shadow: var(--field-shadow);
  }
  .status {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px 10px;
    min-height: 32px;
    margin: 0;
    padding: 4px 22px 10px;
    font-size: 13px;
    color: var(--mute);
  }
  progress {
    width: 160px;
    accent-color: var(--accent);
  }
  .art {
    height: clamp(260px, 62vh, 720px);
  }
  .art:fullscreen {
    height: 100%;
  }
  .art-foot {
    padding: 6px 14px;
    font: 13px var(--mono);
    color: var(--mute);
    border-top: 1px solid var(--line);
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 12px 16px 16px;
  }
  legend {
    padding: 0;
    margin-bottom: 10px;
    font-weight: 700;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .taskbar {
    position: fixed;
    inset: auto 0 0;
    z-index: 10;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 52px;
    padding: 0 12px 0 0;
    background: var(--taskbar);
    color: #fff;
    border-top: 1px solid var(--taskbar-line);
  }
  .start {
    height: 100%;
    padding: 0 26px 0 20px;
    border: 0;
    border-radius: 0 18px 18px 0;
    background: var(--start);
    color: #fff;
    font-size: 20px;
    font-weight: 800;
    font-style: italic;
    box-shadow: none;
  }
  .task {
    background: var(--task);
    color: #fff;
    border: 1px solid rgb(255 255 255 / 0.25);
    box-shadow: none;
  }
  .tray {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    min-height: 44px;
    font-weight: 700;
    cursor: pointer;
  }
  .tray input {
    width: 20px;
    height: 20px;
    accent-color: var(--accent);
  }
  .clock {
    padding-left: 12px;
    border-left: 1px solid rgb(255 255 255 / 0.3);
    font-variant-numeric: tabular-nums;
  }
  .toast {
    position: fixed;
    bottom: 68px;
    left: 50%;
    translate: -50% 0;
    z-index: 20;
    margin: 0;
    padding: 8px 16px;
    border-radius: 999px;
    background: #10243a;
    color: #fff;
    font-weight: 700;
  }

  /* Téléphone : une colonne (recherche, art, retouches, alternatives). */
  @media (max-width: 860px) {
    .desktop {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'head' 'search' 'art' 'edits' 'alts';
      grid-template-rows: none;
      gap: 14px;
      padding: 16px 12px 76px;
    }
    .mobile-head {
      grid-area: head;
    }
    h1 {
      margin: 0;
      font-size: 28px;
      color: var(--head-ink);
    }
    .desktop :global(.search-win .titlebar) {
      display: none;
    }
    .art {
      height: auto;
      aspect-ratio: 16 / 11;
    }
    .alts {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .taskbar {
      overflow-x: auto;
      gap: 6px;
    }
    .start {
      padding: 0 16px 0 14px;
    }
    .task {
      padding: 0 12px;
      white-space: nowrap;
    }
    .clock {
      display: none;
    }
    .desk-only {
      display: none;
    }
    .mobile-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .mobile-head .tray {
      margin: 0;
      color: var(--head-ink);
    }
    .search button {
      min-height: 48px;
      padding: 0 18px;
      font-size: 17px;
    }
  }
</style>
