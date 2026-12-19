import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  // Pages sert le site sous /ASCII/
  base: '/ASCII/',
  plugins: [svelte()],
})
