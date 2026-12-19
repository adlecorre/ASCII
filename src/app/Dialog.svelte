<script lang="ts">
  import type { Snippet } from 'svelte'
  import { fr } from '../i18n/fr.ts'

  let {
    title,
    open = $bindable(false),
    children,
  }: { title: string; open: boolean; children: Snippet } = $props()
  let dialog: HTMLDialogElement
  const id = $props.id()

  // <dialog> natif : focus piégé, Échap et retour du focus gérés par le navigateur.
  $effect(() => {
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  })
</script>

<dialog bind:this={dialog} aria-labelledby={id} onclose={() => (open = false)}>
  <header>
    <h2 {id}>{title}</h2>
    <button class="flat" onclick={() => (open = false)}>{fr.close}</button>
  </header>
  <div class="content">{@render children()}</div>
</dialog>

<style>
  dialog {
    width: min(680px, calc(100vw - 24px));
    max-height: calc(100dvh - 48px);
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--glass-solid);
    color: var(--ink);
    box-shadow: var(--shadow);
  }
  dialog::backdrop {
    background: rgb(10 30 60 / 0.35);
  }
  header {
    position: sticky;
    top: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 14px;
    background: var(--titlebar);
    border-bottom: 1px solid var(--line);
  }
  h2 {
    margin: 0;
    font-size: 16px;
  }
  .content {
    padding: 16px 20px 20px;
  }
</style>
