import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readdirSync } from 'fs';

// one page per 3D app (generated into ./apps by scripts/pages.mjs)
const pages = Object.fromEntries(
  readdirSync(resolve(__dirname, 'apps'))
    .filter(f => f.endsWith('.html'))
    .map(f => [f.replace('.html', ''), resolve(__dirname, 'apps', f)])
);

export default defineConfig({
  base: './',
  build: {
    outDir: '../web',
    emptyOutDir: false,      // the hub, films and older pages are written there by tools/build.py
    assetsDir: 'assets',
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      input: pages,
      output: {
        // three.js and the shared engine are cached once and reused by every app
        manualChunks: id => (id.includes('node_modules/three') ? 'three' : id.includes('/src/engine/engine.js') ? 'engine' : id.includes('/src/engine/') ? 'shared' : undefined),
      },
    },
  },
});
