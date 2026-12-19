<script lang="ts">
  import { loadPiece, mount } from '../engine/player.ts'

  let { id, label, onpick }: { id: string; label: string; onpick: () => void } = $props()
  let host: HTMLSpanElement

  // Une image fixe suffit pour une vignette : pas de boucle d'animation en plus.
  $effect(() => {
    let stop = () => {}
    let cancelled = false
    loadPiece(id).then((mod) => {
      if (!cancelled) stop = mount(host, mod, { look: 'original', still: true }).stop
    })
    return () => {
      cancelled = true
      stop()
    }
  })
</script>

<button class="thumb" onclick={onpick}>
  <span class="screen" aria-hidden="true"><span class="host" bind:this={host}></span></span>
  <span class="file">{label}</span>
</button>

<style>
  .thumb {
    display: grid;
    gap: 6px;
    justify-items: center;
    padding: 4px;
    background: none;
    border: 0;
    box-shadow: none;
    min-width: 0;
    color: inherit;
  }
  .screen {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 10;
    background: var(--screen);
    border: 3px solid #fff;
    border-radius: 8px;
    box-shadow: var(--shadow);
    padding: 3px;
  }
  .host {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
  .file {
    max-width: 100%;
    padding: 2px 10px;
    border-radius: 6px;
    background: var(--label-bg);
    color: var(--label-ink);
    font-weight: 700;
    font-size: 14px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .thumb:hover .file,
  .thumb:focus-visible .file {
    background: var(--accent);
    color: #fff;
  }
</style>
