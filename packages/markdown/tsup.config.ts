import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  external: ['fict'],
  // remend exposes an import-only entry point. Bundle it so require() works too.
  noExternal: ['remend'],
  banner: { js: '/*! Includes remend (c) 2023 Vercel, Inc. Apache-2.0, see THIRD_PARTY_NOTICES */' },
  clean: true,
  dts: true,
  sourcemap: true,
})
