import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@ftm/engine': fileURLToPath(new URL('../engine/src/index.ts', import.meta.url)),
    },
  },
  optimizeDeps: { exclude: ['@ftm/engine'] },
  build: { outDir: 'dist', sourcemap: true },
});
