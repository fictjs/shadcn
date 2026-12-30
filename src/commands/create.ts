import { lstat, mkdtemp, readdir, rename, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import cli from '../../package.json'
import { loadConfig } from '../core/config'
import { getBuiltinTheme, listBuiltinBlockNames } from '../registry'
import { listBuiltinExampleNames } from '../registry/examples'
import { createTemplateContext } from '../registry/context'
import { getBlocksDir, getExamplesDir } from '../core/layout'
import { assertPackageSpec } from '../core/dependency'
import { readJsonFile, readTextIfExists, resolvePathWithinRoot, upsertTextFile, writeJsonFile } from '../core/io'
import { isProjectName, isProjectTemplate } from '../core/starter'
import { detectPackageManager, installProject } from '../core/project'
import type { FictcnConfig, InitOptions } from '../core/types'

type Dependencies = { dependencies: string[]; devDependencies: string[] }
type Initialize = (options: InitOptions) => Promise<Dependencies>
type Manifest = { dependencies: Record<string, string>; devDependencies: Record<string, string> }
const versions: Record<string, string> = { ...cli.dependencies, ...cli.devDependencies }

function include(target: Record<string, string>, specs: string[]) {
  for (const spec of specs) {
    assertPackageSpec(spec)
    const index = spec.indexOf('@', 1)
    const name = index < 0 ? spec : spec.slice(0, index)
    const version = index < 0 ? versions[name] : spec.slice(index + 1)
    target[name] = version && !version.startsWith('workspace:') ? version : 'latest'
  }
}

async function viteProject(root: string, name: string) {
  const dependencies = {}
  const devDependencies = {}
  include(dependencies, ['fict', '@fictjs/runtime'])
  include(devDependencies, ['@fictjs/vite-plugin', 'vite', 'typescript', '@types/node'])
  await writeJsonFile(path.join(root, 'package.json'), {
    name, private: true, type: 'module', engines: { node: '>=22.18.0' },
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview', typecheck: 'tsc --noEmit' },
    dependencies, devDependencies,
  })
  await writeJsonFile(path.join(root, 'tsconfig.json'), {
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true,
      jsx: 'preserve', jsxImportSource: 'fict', skipLibCheck: true, types: ['vite/client', 'node'],
    },
    include: ['src', 'vite.config.ts'],
  })
  await upsertTextFile(root, '.gitignore', 'node_modules\ndist\n.vite\n.DS_Store\n')
  await upsertTextFile(root, 'vite.config.ts', `import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import fict from '@fictjs/vite-plugin'

export default defineConfig({
  plugins: [fict()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
`)
  await upsertTextFile(root, 'index.html', `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${name}</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`)
  await upsertTextFile(root, 'src/main.tsx', `import { render } from 'fict'
import App from './App'
import './styles/globals.css'

render(() => <App />, document.getElementById('app')!)
`)
}

async function kitProject(root: string, minimal: boolean) {
  const { scaffoldProject } = await import('@fictjs/create-fict')
  await scaffoldProject(root, {
    yes: true, adapter: minimal ? 'static' : 'node', vitest: !minimal, eslint: !minimal, tailwind: false,
  })
  if (minimal) return
  // This is the untouched create-fict template in the staging directory.
  // Never modify an existing project's lint configuration during init.
  const eslint = await readTextIfExists(path.join(root, 'eslint.config.js'))
  if (eslint) await upsertTextFile(root, 'eslint.config.js', eslint.replace('  prettier,', `  {
    // Components destructure options to keep them out of forwarded DOM props.
    files: ['src/components/**/*.tsx', 'src/lib/**/*.tsx'],
    rules: { '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }] },
  },
  {
    // This third-party type bundle is generated from @tanstack/ai-client.
    files: ['src/lib/tanstack-client.d.ts'],
    rules: { '@typescript-eslint/no-explicit-any': 'off' },
  },
  prettier,`))
}

function welcome(alias: string, file: string) {
  return `import { $state } from 'fict'
import { Button } from '${alias}/components/ui/button'

export default function App() {
  let count = $state(0)
  return (
    <main class="grid min-h-svh place-content-center gap-6 px-6 text-center">
      <div class="space-y-2">
        <h1 class="text-3xl font-semibold tracking-tight">Fict + shadcn</h1>
        <p class="text-sm text-muted-foreground">Edit <code>${file}</code> to get started.</p>
      </div>
      <Button class="justify-self-center" onClick={() => count++}>Count is {count}</Button>
    </main>
  )
}
`
}

// Only render a page explicitly requested from a bundled registry. Installing
// dependencies (including an arbitrary URL) must not make them entry points.
function selectedPage(items: string[]) {
  const examples = new Set(listBuiltinExampleNames())
  const blocks = new Set(listBuiltinBlockNames())
  for (const item of items) {
    const name = item.replace(/^@(?:fict|shadcn)\//, '')
    if (examples.has(name)) return { name, example: true }
    if (blocks.has(name)) return { name, example: false }
  }
}

async function preview(root: string, config: FictcnConfig, item: { name: string; example: boolean }) {
  const dir = item.example ? getExamplesDir(config) : getBlocksDir(config)
  const file = dir + '/' + item.name + '.tsx'
  const source = await readTextIfExists(resolvePathWithinRoot(root, file))
  const entry = item.example ? 'Example' : source?.match(/^export function (\w+)\(/m)?.[1]
  if (!source || !entry) throw new Error('Missing starter preview for ' + item.name)
  const specifier = item.example ? entry : '{ ' + entry + ' }'
  const wrapper = item.example ? '<main class="grid min-h-svh place-items-center p-4 sm:p-8"><div class="min-w-0 max-w-full">' : ''
  return `import ${specifier} from '${createTemplateContext(config).aliasFor(file)}'

export default function App() {
  return ${wrapper}<${entry} />${item.example ? '</div></main>' : ''}
}
`
}

async function checkTarget(target: string) {
  const stat = await lstat(target).catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  if (stat && (!stat.isDirectory() || (await readdir(target)).length)) {
    throw new Error('Choose an empty project directory. Existing files are never replaced by a new template.')
  }
}

export async function createProject(options: InitOptions, initialize: Initialize) {
  const { template = 'vite', name = 'my-app' } = options
  if (!isProjectTemplate(template)) throw new Error('Choose a vite, kit or start template.')
  if (!isProjectName(name)) {
    throw new Error('Use a project name such as my-app under the working directory.')
  }
  const parent = path.resolve(options.cwd ?? process.cwd())
  const target = resolvePathWithinRoot(parent, name)
  await checkTarget(target)
  // Keep file and dependency failures out of the destination. Only this
  // temporary directory is ever removed, including when --force is set.
  const stage = await mkdtemp(path.join(options.dryRun ? tmpdir() : parent, '.fictcn-new-'))
  const root = path.join(stage, name)
  try {
    const vite = template === 'vite'
    const alias = vite ? '@' : '~'
    if (vite) await viteProject(root, name.toLowerCase())
    else await kitProject(root, template === 'start')
    const page = vite ? 'src/App.tsx' : 'src/routes/index.tsx'
    const selection = selectedPage(options.components ?? [])
    const items = [...new Set([...(selection ? [] : ['button']), ...(options.components ?? [])])]
    const deps = await initialize({
      ...options, cwd: root, components: items, silent: true, skipInstall: true, force: false, dryRun: false,
    })
    const config = await loadConfig(root)
    if (config.aliases.base !== alias) throw new Error('Unexpected project alias in starter template.')
    await upsertTextFile(root, page, selection ? await preview(root, config, selection) : welcome(alias, page))
    const theme = items.map(item => item.replace(/^@(?:fict|shadcn)\//, '')).reverse().find(item => getBuiltinTheme(item))
    const html = await readTextIfExists(path.join(root, 'index.html'))
    if (!html) throw new Error('Missing starter HTML.')
    const attributes = [theme && 'class="' + theme + '"', config.design?.rtl && 'dir="rtl"'].filter(Boolean)
    const document = html.replace(/<title>[^<]*<\/title>/, '<title>' + name + '</title>')
    await upsertTextFile(root, 'index.html', attributes.length
      ? document.replace('<html ', '<html ' + attributes.join(' ') + ' ')
      : document)
    const manifest = await readJsonFile<Manifest>(path.join(root, 'package.json'))
    include(manifest.dependencies, deps.dependencies)
    include(manifest.devDependencies, deps.devDependencies)
    await writeJsonFile(path.join(root, 'package.json'), manifest)
    const pm = await detectPackageManager(parent)
    if (!options.dryRun) {
      if (!options.skipInstall) await installProject(pm, root, options.silent)
      await checkTarget(target)
      await rename(root, target)
    }
    if (!options.silent) {
      console.log((options.dryRun ? 'Would create ' : 'Created ') + template + ' project in ' + target)
      console.log('  cd ' + name)
      if (options.skipInstall) console.log('  ' + pm + ' install')
      console.log('  ' + pm + ' run dev')
    }
  } finally {
    await rm(stage, { force: true, recursive: true })
  }
}
