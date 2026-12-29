import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { heads } from './head.ts';

const root = resolve(import.meta.dirname);
const src = (folder: string) => resolve(root, '../src', folder);

export default defineConfig({
  root,
  // The page also works in a folder, as GitHub Pages needs it.
  base: './',
  resolve: {
    alias: {
      '@shared': src('shared'),
      '@blocks': src('blocks'),
      '@parts': src('parts'),
      '@simulation': src('simulation'),
      '@locales': src('locales'),
      '@renderer': src('renderer'),
      '@examples': resolve(root, '../examples'),
    },
  },
  plugins: [
    react(),
    heads(),
    {
      // The app loads all languages at once; a page should only load the one that is read.
      name: 'site-languages',
      enforce: 'pre',
      resolveId: (source, importer) =>
        source === '../i18n' && importer?.includes('/src/renderer/') ? resolve(root, 'language.ts') : null,
    },
  ],
  worker: { format: 'es' },
  build: {
    outDir: resolve(root, '../out/site'),
    emptyOutDir: true,
    target: 'es2023',
    chunkSizeWarningLimit: 3000,
    rollupOptions: {
      input: [
        resolve(root, 'index.html'),
        resolve(root, 'blocks.html'),
        resolve(root, 'tr/index.html'),
        resolve(root, 'tr/blocks.html'),
      ],
    },
  },
});
