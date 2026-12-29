import { readFileSync } from 'node:fs'
import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'neutral',
  target: 'es2022',
  external: ['fict'],
  clean: true,
  dts: { banner: '/*! TanStack AI chat types\n' + readFileSync('node_modules/@tanstack/ai-client/LICENSE', 'utf8').trim() + '\n*/' },
  sourcemap: true,
})
