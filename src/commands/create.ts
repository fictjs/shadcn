import { lstat, mkdtemp, readdir, rename, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import cli from '../../package.json'
import { javascriptStarter } from './javascript-starter'
import { projectSourcePath } from '../core/language'
import { loadConfig } from '../core/config'
import { DEFAULT_CONFIG, DEV_DEPENDENCIES } from '../core/constants'
import { configureDesign } from '../../packages/styles/src/design'
import { createPostcssConfig } from '../core/templates'
import { isItemAddress, itemAddress } from '../registry/addresses'
import { getBuiltinTheme, listBuiltinBlockNames } from '../registry'
import { listBuiltinExampleNames } from '../registry/examples'
import { createTemplateContext } from '../registry/context'
import { getBlocksDir, getExamplesDir } from '../core/layout'
import { assertPackageSpec } from '../core/dependency'
import { readJsonFile, readTextIfExists, resolvePathWithinRoot, upsertTextFile, writeJsonFile } from '../core/io'
import { isProjectName, isProjectTemplate } from '../core/starter'
import { detectPackageManager, installProject, type PackageManager } from '../core/project'
import type { FictcnConfig, InitOptions } from '../core/types'

type Dependencies = { dependencies: string[]; devDependencies: string[] }
type Initialize = (options: InitOptions) => Promise<Dependencies>
type Manifest = { name: string; dependencies: Record<string, string>; devDependencies: Record<string, string> }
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
  // Preserve the signal metadata for hooks across development server restarts.
  optimizeDeps: { exclude: ['@fictjs/hooks'] },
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
  // Kit 0.2 disables Vite config files in its dev CLI. Use the public plugin
  // so both Kit starters keep hook metadata visible on warm starts, too.
  const manifest = path.join(root, 'package.json')
  const pkg = await readJsonFile<{ scripts: Record<string, string> }>(manifest)
  pkg.scripts['dev:kit'] = pkg.scripts.dev
  pkg.scripts.dev = 'vite'
  await writeJsonFile(manifest, pkg)
  const tsconfig = path.join(root, 'tsconfig.json')
  const config = await readJsonFile<{ include: string[] }>(tsconfig)
  config.include.push('vite.config.ts')
  await writeJsonFile(tsconfig, config)
  await upsertTextFile(root, 'vite.config.ts', `import { loadConfig } from '@fictjs/kit/config'
import { fictKit } from '@fictjs/kit/vite'
import { defineConfig } from 'vite'

export default defineConfig(async () => {
  const kit = await loadConfig()
  return {
    appType: 'custom' as const,
    plugins: fictKit({ compiler: kit.compiler, resumable: kit.ssr.resumable }),
    optimizeDeps: { exclude: ['@fictjs/hooks'] },
  }
})
`)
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

const workspaceAlias = '@workspace/ui'

async function workspace(
  root: string, app: string, library: string, name: string, pm: PackageManager, options: InitOptions,
) {
  const run = (script: string) => 'cd apps/web && ' + pm + ' run ' + script
  await writeJsonFile(path.join(root, 'package.json'), {
    name: name.toLowerCase(), private: true, workspaces: ['apps/*', 'packages/*'],
    fictcn: { ui: 'packages/ui' },
    scripts: {
      dev: run('dev'), build: run('build'), preview: run('preview'),
      typecheck: 'cd packages/ui && ' + pm + ' run typecheck && cd ../../apps/web && ' + pm + ' run typecheck',
      ...(options.template === 'kit' && { lint: run('lint'), test: run('test') }),
    },
  })
  await upsertTextFile(root, 'pnpm-workspace.yaml', "packages:\n  - 'apps/*'\n  - 'packages/*'\n")
  await upsertTextFile(root, '.gitignore', 'node_modules\ndist\n.vite\n.fict\n.DS_Store\n')
  const dependencies = {}
  const devDependencies = {}
  include(dependencies, ['fict', '@fictjs/runtime'])
  include(devDependencies, ['typescript', '@types/node'])
  await writeJsonFile(path.join(library, 'package.json'), {
    name: workspaceAlias, private: true, version: '0.0.0', type: 'module',
    exports: { './styles.css': './src/styles/globals.css', './*': './src/*' },
    scripts: { typecheck: 'tsc --noEmit' }, dependencies, devDependencies,
  })
  await writeJsonFile(path.join(library, 'tsconfig.json'), {
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true,
      jsx: 'preserve', jsxImportSource: 'fict', skipLibCheck: true, types: ['node'],
    },
    include: ['src', 'tailwind.config.ts'],
  })
  await writeJsonFile(path.join(library, 'fictcn.json'), {
    ...DEFAULT_CONFIG, aliases: { base: workspaceAlias }, ...configureDesign(DEFAULT_CONFIG, options),
    ...(options.tsx === false && { tsx: false, tailwindConfig: 'tailwind.config.js' }),
    ...(options.cssVariables !== undefined && { cssVariables: options.cssVariables }),
  })

  const pkg = await readJsonFile<Manifest>(path.join(app, 'package.json'))
  pkg.name = '@workspace/web'
  pkg.dependencies[workspaceAlias] = pm === 'pnpm' || pm === 'bun' ? 'workspace:*' : '*'
  include(pkg.devDependencies, DEV_DEPENDENCIES)
  await writeJsonFile(path.join(app, 'package.json'), pkg)
  const ts = await readJsonFile<{ compilerOptions: { paths?: Record<string, string[]> } }>(path.join(app, 'tsconfig.json'))
  ts.compilerOptions.paths = { ...ts.compilerOptions.paths, [workspaceAlias + '/*']: ['../../packages/ui/src/*'] }
  await writeJsonFile(path.join(app, 'tsconfig.json'), ts)
  await upsertTextFile(app, 'postcss.config.mjs', createPostcssConfig('esm'))
  const vite = !options.template || options.template === 'vite'
  const entry = vite ? 'src/main.tsx' : 'src/entry-client.ts'
  const source = await readTextIfExists(path.join(app, entry))
  if (!source) throw new Error('Missing starter entry ' + entry)
  const css = "import '@workspace/ui/styles.css'"
  await upsertTextFile(app, entry, vite ? source.replace("import './styles/globals.css'", css) : css + '\n' + source)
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
  const file = projectSourcePath(dir + '/' + item.name + '.tsx', config)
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
    const pm = await detectPackageManager(parent)
    const app = options.monorepo ? path.join(root, 'apps/web') : root
    const library = options.monorepo ? path.join(root, 'packages/ui') : root
    const alias = options.monorepo ? workspaceAlias : vite ? '@' : '~'
    if (vite) await viteProject(app, name.toLowerCase())
    else await kitProject(app, template === 'start')
    if (options.monorepo) await workspace(root, app, library, name, pm, options)
    if (options.tsx === false) {
      await javascriptStarter(app)
      if (options.monorepo) await javascriptStarter(library)
    }
    const ignore = await readTextIfExists(path.join(root, '.gitignore')) ?? ''
    await upsertTextFile(root, '.gitignore', ignore.trimEnd() + '\n.env\n.env.*\n!.env.example\n')
    const selection = selectedPage(options.components ?? [])
    // Local manifests live next to the calling project, outside the
    // temporary staging directory that becomes the destination.
    const requested = (options.components ?? []).map(item => isItemAddress(item) ? itemAddress(item, parent).url : item)
    const items = [...new Set([...(selection ? [] : ['button']), ...requested])]
    const deps = await initialize({
      ...options, cwd: library, components: items, silent: true, skipInstall: true, force: false, dryRun: false,
    })
    const config = await loadConfig(library)
    if (config.aliases.base !== alias) throw new Error('Unexpected project alias in starter template.')
    const page = projectSourcePath(vite ? 'src/App.tsx' : 'src/routes/index.tsx', config)
    await upsertTextFile(app, page, selection ? await preview(library, config, selection) : welcome(alias, page))
    const theme = items.map(item => item.replace(/^@(?:fict|shadcn)\//, '')).reverse().find(item => getBuiltinTheme(item))
    const html = await readTextIfExists(path.join(app, 'index.html'))
    if (!html) throw new Error('Missing starter HTML.')
    const attributes = [theme && 'class="' + theme + '"', config.design?.rtl && 'dir="rtl"'].filter(Boolean)
    const document = html.replace(/<title>[^<]*<\/title>/, '<title>' + name + '</title>')
    await upsertTextFile(app, 'index.html', attributes.length
      ? document.replace('<html ', '<html ' + attributes.join(' ') + ' ')
      : document)
    const manifest = await readJsonFile<Manifest>(path.join(library, 'package.json'))
    include(manifest.dependencies, deps.dependencies)
    include(manifest.devDependencies, deps.devDependencies)
    await writeJsonFile(path.join(library, 'package.json'), manifest)
    if (!options.dryRun) {
      if (!options.skipInstall) await installProject(pm, root, options.silent, options.monorepo)
      await checkTarget(target)
      await rename(root, target)
    }
    if (!options.silent) {
      console.log((options.dryRun ? 'Would create ' : 'Created ') + template + (options.monorepo ? ' workspace in ' : ' project in ') + target)
      console.log('  cd ' + name)
      if (options.skipInstall) console.log('  ' + pm + ' install')
      console.log('  ' + pm + ' run dev')
    }
  } finally {
    await rm(stage, { force: true, recursive: true })
  }
}
