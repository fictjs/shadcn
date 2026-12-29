import { copyFile, readFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      'bin/fictcn': 'src/bin/fictcn.ts',
    },
    async onSuccess() {
      await copyFile('templates/tailwind.css.txt', 'dist/tailwind.css')
    },
    esbuildPlugins: [{
      name: 'registry-source',
      setup(build) {
        build.onLoad({ filter: /\.(?:tsx?|js|txt)$/ }, async args => {
          if (args.suffix !== '?raw') return
          return { contents: await readFile(args.path), loader: 'text' }
        })
      },
    }],
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true,
    splitting: false,
    target: 'node22',
    outDir: 'dist',
    shims: false,
    minify: false,
  },
])
