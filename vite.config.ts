import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { viteStaticCopy } from 'vite-plugin-static-copy';

export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs', // correct path to worker
          dest: 'client/public' // ensure worker is copied to public folder
        }
      ]
    })
  ],
  root: 'client',
  build: {
    outDir: '../dist',
  },
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'client/src'),
    },
  },
});
