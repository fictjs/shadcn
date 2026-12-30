import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/schema.ts', 'src/transform.ts'],
  format: ['esm', 'cjs'],
  platform: 'node',
  shims: true,
  target: 'node22',
  clean: true,
  dts: true,
  sourcemap: true,
})
