import { copyFile, mkdir, readFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      'bin/fictcn': 'src/bin/fictcn.ts',
    },
    async onSuccess() {
      await copyFile('templates/tailwind.css.txt', 'dist/tailwind.css')
      // Keep the examples outside the CLI bundles. Read an item's source only
      // when adding or inspecting it, including in a completely offline project.
      const root = 'apps/v4/public/r/fict'
      const index: { type: string; name: string }[] =
        JSON.parse(await readFile(`${root}/index.json`, 'utf8'))
      const examples = index.filter(entry => entry.type === 'registry:example')
      await mkdir('dist/examples', { recursive: true })
      await copyFile(`${root}/index.json`, 'dist/examples/index.json')
      for (const { name } of examples) {
        if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid example name: ${name}`)
        await copyFile(`${root}/${name}.json`, `dist/examples/${name}.json`)
      }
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
    shims: true,
    minify: false,
  },
])
