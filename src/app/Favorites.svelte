<script lang="ts">
  import { fr } from '../i18n/fr.ts'
  import type { WorkState } from '../share/link.ts'
  import {
    exportFavorites,
    importFavorites,
    parseFavorites,
    removeFavorite,
    type Favorite,
  } from '../storage/favorites.ts'
  import Dialog from './Dialog.svelte'
  import { download } from './download.ts'

  let {
    open = $bindable(false),
    list,
    names,
    looks,
    onopen,
    onchange,
    onnotice,
  }: {
    open: boolean
    list: Favorite[]
    names: Map<string, string>
    looks: Set<string>
    onopen: (s: WorkState) => void
    onchange: () => void
    onnotice: (m: string) => void
  } = $props()

  async function importFile(e: Event) {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    try {
      const n = await importFavorites(
        parseFavorites(await file.text(), new Set(names.keys()), looks),
      )
      onnotice(fr.favorites.imported(n))
      onchange()
    } catch (err) {
      onnotice(err instanceof Error ? err.message : String(err))
    }
  }
</script>

<Dialog title={fr.favorites.title} bind:open>
  {#if list.length}
    <ul>
      {#each list as f (f.id + f.look)}
        <li>
          <span>{names.get(f.id)} <small>· {fr.edits.looks[f.look]}</small></span>
          <span class="row">
            <button onclick={() => onopen(f)}>{fr.favorites.open}</button>
            <button class="flat" onclick={() => removeFavorite(f).then(onchange)}>
              {fr.favorites.remove}
            </button>
          </span>
        </li>
      {/each}
    </ul>
  {:else}
    <p>{fr.favorites.empty}</p>
  {/if}
  <p class="note">{fr.favorites.note}</p>
  <div class="row">
    <button
      disabled={!list.length}
      onclick={() =>
        download(
          new Blob([exportFavorites(list)], { type: 'application/json' }),
          'atelier-ascii-favoris.json',
        )}
    >
      {fr.favorites.export}
    </button>
    <label class="button flat">
      {fr.favorites.import}
      <input class="sr-only" type="file" accept="application/json,.json" onchange={importFile} />
    </label>
  </div>
</Dialog>

<style>
  ul {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    padding: 6px 0;
    border-bottom: 1px solid var(--line);
  }
  .row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .note {
    color: var(--mute);
    font-size: 14px;
  }
  label:focus-within {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
</style>
