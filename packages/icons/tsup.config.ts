import { defineConfig } from 'tsup'

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    templates: 'src/templates.ts',
    ...Object.fromEntries(['lucide', 'tabler', 'phosphor', 'remixicon', 'hugeicons'].map(name => [name, `src/catalog/${name}.ts`])),
  },
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  external: ['fict', '@hugeicons/core-free-icons'],
  clean: true,
  dts: true,
  sourcemap: true,
})
