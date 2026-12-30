import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/schema.ts'],
  format: ['esm', 'cjs'],
  platform: 'node',
  target: 'node22',
  clean: true,
  dts: true,
  sourcemap: true,
})
