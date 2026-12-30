import { copyExamples, copyRegistryMetadata } from './scripts/lib/copy-examples.mjs'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
      mcp: 'src/mcp/index.ts',
      registry: 'src/registry-api.ts',
      schema: 'packages/registry/src/schema.ts',
      preset: 'packages/styles/src/preset.ts',
      icons: 'packages/icons/src/templates.ts',
      utils: 'src/utils.ts',
      'bin/fictcn': 'src/bin/fictcn.ts',
    },
    async onSuccess() {
      await copyFile('packages/typeset/typeset.css', 'dist/typeset.css')
      await copyFile('templates/tailwind.css.txt', 'dist/tailwind.css')
      await mkdir('dist/styles', { recursive: true })
      const styles = JSON.parse(await readFile('packages/styles/src/classes.json', 'utf8'))
      for (const [name, map] of Object.entries(styles)) {
        await writeFile(`dist/styles/${name}.json`, JSON.stringify(map))
      }
      await copyFile('packages/styles/LICENSE.shadcn', 'dist/styles/LICENSE.shadcn')
      await Promise.all([copyExamples(process.cwd()), copyRegistryMetadata(process.cwd())])
    },
    esbuildPlugins: [{
      name: 'registry-source',
      setup(build) {
        // The small registry API can be used for local files alone. Load the bundled
        // component sources only when a command needs the Fict project resolver.
        build.onResolve({ filter: /^\.\/index$/ }, args =>
          args.importer.endsWith('registry-api.ts') ? { path: '@fictjs/shadcn', external: true } : undefined)
        // Use the same registry instance for both public import paths, including
        // error classes, caches and the project resolver loaded on demand.
        build.onResolve({ filter: /^\.\/registry-api$/ }, () => ({ path: '@fictjs/shadcn/registry', external: true }))
        // Keep the MCP SDK and its second registry bundle off the ordinary CLI startup path.
        build.onResolve({ filter: /^\.\.\/mcp$/ }, () => ({ path: '@fictjs/shadcn/mcp', external: true }))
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
