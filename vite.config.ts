import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        // The publication landing page (downloads).
        main: resolve(import.meta.dirname, 'index.html'),
        // The print route used by scripts/build-pdf.mjs to render the A4 editions.
        book: resolve(import.meta.dirname, 'book.html'),
      },
    },
  },
});
