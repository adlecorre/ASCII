<script lang="ts">
  import license from 'ascii-magic-art/LICENSE?raw'
  import Dialog from './Dialog.svelte'
  import { WALLPAPER } from './wallpaper.ts'

  let { open = $bindable(false) }: { open: boolean } = $props()
</script>

<Dialog title="Crédits et mentions" bind:open>
  <h3>Les animations</h3>
  <p>
    Les animations viennent de <a href="https://www.ascii-magic.com/ascii">ASCII Magic</a>
    (paquet <code>ascii-magic-art</code>), publiées sous licence MIT. Elles sont présentées ici avec
    des titres et descriptions traduits en français.
  </p>
  <details>
    <summary>Licence MIT d’ascii-magic-art</summary>
    <pre>{license}</pre>
  </details>

  <h3>Recherche par le sens</h3>
  <p>
    Modèle <a href="https://huggingface.co/intfloat/multilingual-e5-small">multilingual-e5-small</a>
    (licence MIT), version ONNX de Xenova, exécuté dans ton navigateur avec
    <a href="https://github.com/huggingface/transformers.js">Transformers.js</a> (Apache 2.0). Le modèle
    est téléchargé depuis Hugging Face à la première visite, puis gardé en cache. Tes recherches ne quittent
    pas ton appareil.
  </p>

  <h3>Le reste</h3>
  <ul>
    <li>Polices Nunito et JetBrains Mono (SIL Open Font License), hébergées avec le site.</li>
    <li>Export GIF : gifenc (MIT).</li>
    <li>
      Fond d’écran du mode Aero :
      {#if WALLPAPER}<a href={WALLPAPER.href}>{WALLPAPER.credit}</a>{:else}dégradé dessiné en CSS,
        sans photo.{/if}
    </li>
  </ul>

  <h3>Mentions légales</h3>
  <p>
    <strong>Éditeur :</strong> site personnel de
    <a href="https://github.com/adlecorre">adlecorre</a>
    (contact via GitHub).<br />
    <strong>Hébergeur :</strong> GitHub, Inc. (GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco,
    CA 94107, États-Unis.
  </p>
  <p>
    Ce site ne dépose aucun cookie et ne mesure pas l’audience. Tes favoris et le choix du mode
    d’affichage sont enregistrés dans ton navigateur uniquement.
  </p>
</Dialog>

<style>
  h3 {
    margin: 18px 0 6px;
    font-size: 15px;
  }
  h3:first-child {
    margin-top: 0;
  }
  p,
  li {
    line-height: 1.5;
  }
  pre {
    white-space: pre-wrap;
    font-family: var(--mono);
    font-size: 12px;
  }
</style>
