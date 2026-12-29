import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';

const alias = {
  '@shared': resolve('src/shared'),
  '@blocks': resolve('src/blocks'),
  '@parts': resolve('src/parts'),
  '@simulation': resolve('src/simulation'),
  '@locales': resolve('src/locales'),
  '@renderer': resolve('src/renderer'),
  '@examples': resolve('examples'),
};

export default defineConfig({
  // Nothing is loaded from node_modules, so the installer can leave that folder out.
  main: { resolve: { alias }, build: { externalizeDeps: false } },
  preload: {
    resolve: { alias },
    // A sandboxed preload script must be a single CommonJS file.
    build: { rollupOptions: { output: { format: 'cjs', entryFileNames: 'index.cjs' } } },
  },
  renderer: {
    root: 'src/renderer',
    resolve: { alias },
    plugins: [react()],
    worker: { format: 'es' },
    build: {
      rollupOptions: { input: ['index', 'splash', 'intro'].map((page) => resolve(`src/renderer/${page}.html`)) },
    },
  },
});
