import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';

const isSingleFile = process.env.SINGLE_FILE === 'true';

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), ...(isSingleFile ? [viteSingleFile()] : [])],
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
