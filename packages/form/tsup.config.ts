import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/action.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  external: ['fict'],
  clean: true,
  dts: true,
  sourcemap: true,
})
