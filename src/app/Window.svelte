<script lang="ts">
  import type { Snippet } from 'svelte'

  let {
    title,
    actions,
    children,
    class: cls = '',
  }: { title: string; actions?: Snippet; children: Snippet; class?: string } = $props()
  const id = $props.id()
</script>

<!-- Fenêtre à position fixe : l'époque dans le décor, pas de glisser ni de double-clic. -->
<section class="window {cls}" aria-labelledby={id}>
  <header class="titlebar">
    <h2 {id}>{title}</h2>
    {#if actions}<div class="actions">{@render actions()}</div>{/if}
  </header>
  <div class="body">{@render children()}</div>
</section>

<style>
  .window {
    display: flex;
    flex-direction: column;
    background: var(--glass);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    overflow: hidden;
    min-width: 0;
  }
  .titlebar {
    display: flex;
    align-items: center;
    gap: 8px 16px;
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 8px 14px;
    background: var(--titlebar);
    border-bottom: 1px solid var(--line);
  }
  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }
  .body {
    flex: 1;
    min-height: 0;
  }
</style>
