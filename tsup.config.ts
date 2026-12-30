import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      'bin/fictcn': 'src/bin/fictcn.ts',
    },
    async onSuccess() {
      await copyFile('templates/tailwind.css.txt', 'dist/tailwind.css')
      await mkdir('dist/styles', { recursive: true })
      const styles = JSON.parse(await readFile('packages/styles/src/classes.json', 'utf8'))
      for (const [name, map] of Object.entries(styles)) {
        await writeFile(`dist/styles/${name}.json`, JSON.stringify(map))
      }
      await copyFile('packages/styles/LICENSE.shadcn', 'dist/styles/LICENSE.shadcn')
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
