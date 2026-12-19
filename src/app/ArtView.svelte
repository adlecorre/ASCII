<script lang="ts">
  import { loadPiece, mount, type Player } from '../engine/player.ts'
  import type { PieceModule } from '../engine/types.ts'
  import { fr } from '../i18n/fr.ts'

  let {
    id,
    look,
    name,
    onready,
  }: {
    id: string
    look: string
    name: string
    onready?: (p: Player | null, mod: PieceModule | null) => void
  } = $props()

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let started = $state(!reduce)
  let status = $state<'loading' | 'ok' | 'error'>('loading')
  let host: HTMLDivElement

  // Une pièce ou un look qui change : on recharge le module (mis en cache par le navigateur) et on rejoue.
  $effect(() => {
    const still = !started
    let player: Player | null = null
    let cancelled = false
    status = 'loading'
    onready?.(null, null)
    loadPiece(id).then(
      (mod) => {
        if (cancelled) return
        player = mount(host, mod, { look, still })
        status = 'ok'
        onready?.(player, mod)
      },
      () => !cancelled && (status = 'error'),
    )
    return () => {
      cancelled = true
      player?.stop()
    }
  })
</script>

<div class="stage" role="img" aria-label={fr.art.label(name)}>
  <div class="host" bind:this={host}></div>
  {#if status === 'loading'}<p class="msg">{fr.art.loading}</p>{/if}
  {#if status === 'error'}<p class="msg">{fr.art.error}</p>{/if}
  {#if !started && status === 'ok'}
    <button class="play" onclick={() => (started = true)}>{fr.art.play}</button>
  {/if}
</div>

<style>
  .stage {
    position: relative;
    height: 100%;
    background: var(--screen);
    padding: 10px;
  }
  .host {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
    overflow: hidden;
    color: #e4e4e7;
  }
  .host :global(pre) {
    font-family: Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono', monospace;
  }
  .msg {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    color: #c9d3e0;
    font-family: var(--mono);
  }
  .play {
    position: absolute;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
  }
</style>
