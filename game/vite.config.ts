import { defineConfig } from 'vite';
import pkg from './package.json';
const sha = (process.env.GITHUB_SHA || '').slice(0, 7);
export default defineConfig({
  base: './',
  define: { __VERSION__: JSON.stringify(`v${pkg.version}${sha ? '-' + sha : ''}`) },
  build: { target: 'es2020', outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as any);
