import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/design.ts', 'src/preset.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  clean: true,
  dts: true,
  sourcemap: true,
})
