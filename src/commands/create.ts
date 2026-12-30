import { lstat, mkdtemp, readdir, rename, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import cli from '../../package.json'
import { loadConfig } from '../core/config'
import { getBuiltinTheme } from '../registry'
import { assertPackageSpec } from '../core/dependency'
import { readJsonFile, readTextIfExists, resolvePathWithinRoot, upsertTextFile, writeJsonFile } from '../core/io'
import { detectPackageManager, installProject } from '../core/project'
import type { InitOptions } from '../core/types'

type Dependencies = { dependencies: string[]; devDependencies: string[] }
type Initialize = (options: InitOptions, alias: string) => Promise<Dependencies>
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
  const file = 'src/entry-client.ts'
  const source = await readTextIfExists(path.join(root, file))
  if (!source) throw new Error('Missing Kit client entry.')
  await upsertTextFile(root, file, "import './styles/globals.css'\n" + source)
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
  if (!['vite', 'kit', 'start'].includes(template)) throw new Error('Choose a vite, kit or start template.')
  if (!/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(name) || /^(node_modules|favicon\.ico)$/i.test(name)) {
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
    await upsertTextFile(root, page, welcome(alias, page))
    const items = [...new Set(['button', ...(options.components ?? [])])]
    const deps = await initialize({
      ...options, cwd: root, components: items, silent: true, skipInstall: true, force: false, dryRun: false,
    }, alias)
    const config = await loadConfig(root)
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
