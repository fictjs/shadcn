import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/message-scroller.tsx'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  external: ['fict'],
  clean: true,
  dts: true,
  sourcemap: true,
})
