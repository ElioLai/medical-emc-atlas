import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';
import { atlasPwa } from './pwa/build.ts';

const isSingleFile = process.env.SINGLE_FILE === 'true';

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  publicDir: isSingleFile ? false : 'public',
  define: { 'import.meta.env.ATLAS_PWA': !isSingleFile },
  plugins: [react(), isSingleFile ? viteSingleFile() : atlasPwa()],
  resolve: {
    alias: {
      '@data': path.resolve(import.meta.dirname, '../data'),
    },
  },
  server: {
    fs: {
      allow: ['..'],
    },
  },
  build: {
    target: 'es2022',
    outDir: isSingleFile ? 'dist-single' : 'dist',
  },
});
