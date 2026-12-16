import { defineConfig } from 'vite'

// The shareable build contains only the Autocord game and bundled licenses.
// The original two-entry build and local dev URLs stay unchanged.
export default defineConfig({
  root: 'autocord',
  publicDir: '../public',
  base: './',
  build: { outDir: '../playtest-site/dist', emptyOutDir: true },
})
