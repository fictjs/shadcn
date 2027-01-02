import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { main } from '../src/cli/main'
import { loadConfig, runDiff, runInit } from '../src'

let cwd: string
const root = () => path.join(cwd, 'demo')
const read = (file: string) => readFile(path.join(root(), file), 'utf8')
const options = () => ({ cwd, name: 'demo', silent: true, skipInstall: true })
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-create-'))
  await writeFile(path.join(cwd, 'package.json'), '{"name":"parent"}')
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it.each(['kit', 'start', 'vite'] as const)('creates a complete %s starter under the selected directory', async template => {
  await main(['node', 'fictcn', 'init', 'accordion', 'theme-stone', '-t', template, '-n', 'demo', '--preset', 'nova', '--rtl', '-c', cwd, '-s', '--skip-install'])
  const pkg = JSON.parse(await read('package.json'))
  const alias = template === 'vite' ? '@' : '~'
  const entry = template === 'vite' ? 'src/main.tsx' : 'src/entry-client.ts'
  const page = template === 'vite' ? 'src/App.tsx' : 'src/routes/index.tsx'
  expect(await read('.gitignore')).toContain('\n.env\n.env.*\n!.env.example\n')
  expect(pkg.name).toBe('demo')
  expect(pkg.dependencies).toMatchObject({
    fict: '^0.40.0', '@fictjs/radix-ui': '^0.5.0', cn: '0.5.2', '@fontsource-variable/geist': expect.any(String),
  })
  expect(pkg.devDependencies).toMatchObject({
    '@fictjs/vite-plugin': '^0.40.1', tailwindcss: expect.stringMatching(/^\^4/), postcss: expect.any(String),
  })
  expect(JSON.stringify(pkg)).not.toContain('workspace:')
  expect(await read(entry)).toContain("import './styles/globals.css'")
  expect(await read(page)).toContain("from '" + alias + "/components/ui/button'")
  expect(await read('src/components/ui/accordion.tsx')).toContain("from '" + alias + "/lib/cn'")
  expect(JSON.parse(await read('tsconfig.json')).compilerOptions.paths[alias + '/*']).toEqual(['./src/*'])
  const html = await read('index.html')
  expect(html).toContain('<title>demo</title>')
  expect(html).toContain('<html class="theme-stone" dir="rtl"')
  expect(await read('src/styles/globals.css')).toContain('@import "./themes/theme-stone.css"')
  expect((await loadConfig(root())).design?.rtl).toBe(true)
  if (template === 'kit') {
    const rules = await read('eslint.config.js')
    expect(rules).toContain("files: ['src/components/**/*.tsx', 'src/lib/**/*.tsx']")
    expect(rules).toContain('ignoreRestSiblings: true')
    expect(rules).toContain("files: ['src/lib/tanstack-client.d.ts']")
    expect(rules).toContain('...tseslint.configs.recommended')
  }
  const vite = await read('vite.config.ts')
  expect(vite).not.toContain('@fictjs/hooks')
  expect(JSON.parse(await read('tsconfig.json')).include).toContain('vite.config.ts')
  if (template === 'vite') {
    expect(vite).toContain('plugins: [fict()]')
  } else {
    expect(pkg.dependencies[template === 'kit' ? '@fictjs/adapter-node' : '@fictjs/adapter-static']).toBe('^0.2.0')
    expect(pkg.scripts).toMatchObject({ dev: 'vite', 'dev:kit': 'fict-kit dev', build: 'fict-kit build', preview: 'fict-kit preview' })
    expect(vite).toContain('plugins: fictKit({ compiler: kit.compiler, resumable: kit.ssr.resumable })')
  }
  expect((await runDiff({ cwd: root() })).changed).toEqual([])
  expect(await readdir(cwd)).toEqual(['demo', 'package.json'])
})

it('previews and preflights the full graph without leaving a starter on failure', async () => {
  await runInit({ ...options(), dryRun: true })
  expect(await readdir(cwd)).toEqual(['package.json'])
  await expect(runInit({ ...options(), components: ['missing-item'] })).rejects.toThrow(/Unknown registry/)
  await expect(runInit({ ...options(), preset: 'missing-preset' })).rejects.toThrow()
  expect(await readdir(cwd)).toEqual(['package.json'])
  await mkdir(root())
  await runInit(options())
  expect(await read('src/App.tsx')).toContain('Button')
})

it('does not overwrite a nonempty directory, symlink or an ancestor even with --force', async () => {
  await mkdir(root())
  await writeFile(path.join(root(), 'keep.txt'), 'existing')
  await expect(runInit({ ...options(), force: true })).rejects.toThrow('empty project directory')
  expect(await read('keep.txt')).toEqual('existing')
  await symlink(root(), path.join(cwd, 'link'), 'junction')
  for (const name of ['link', '../other', '.', 'node_modules', '--bad']) {
    await expect(runInit({ ...options(), name, force: true })).rejects.toThrow()
  }
  expect(await readdir(root())).toEqual(['keep.txt'])
})

it.each([
  ['kit', 'button-group-example', "import Example from '~/examples/button-group-example'", 'Example'],
  ['start', '@fict/preview-02', "import { Preview02Block } from '~/components/blocks/preview-02'", 'Preview02Block'],
  ['vite', 'auth/login-form', "import { LoginForm } from '@/components/blocks/auth/login-form'", 'LoginForm'],
] as const)('renders the selected bundled example or block on the %s home page', async (template, name, specifier, entry) => {
  await runInit({ ...options(), template, components: ['theme-stone', name, 'button-demo'] })
  const page = await read(template === 'vite' ? 'src/App.tsx' : 'src/routes/index.tsx')
  expect(page).toContain(specifier)
  expect(page).toContain('<' + entry + ' />')
  expect(await read('src/examples/button-demo.tsx')).toContain('export default')
  expect((await runDiff({ cwd: root() })).changed).toEqual([])
})

it.each(['kit', 'start', 'vite'] as const)('builds a %s workspace around a shared source package', async template => {
  await main(['node', 'fictcn', 'init', '--monorepo', '-t', template, '-n', 'demo', 'button-group-example',
    '--preset', 'mira', '--rtl', '--no-css-variables', '-c', cwd, '-s', '--skip-install'])
  const workspace = JSON.parse(await read('package.json'))
  expect(await read('.gitignore')).toContain('\n.env\n.env.*\n!.env.example\n')
  expect(workspace.workspaces).toEqual(['apps/*', 'packages/*'])
  expect(workspace.fictcn.ui).toBe('packages/ui')
  expect(workspace.scripts.typecheck).toMatch(/packages\/ui.*apps\/web/)
  expect(await read('pnpm-workspace.yaml')).toContain('packages/*')
  const ui = JSON.parse(await read('packages/ui/package.json'))
  expect(ui.name).toBe('@workspace/ui')
  expect(ui.dependencies['@fictjs/radix-ui']).toBeTruthy()
  expect(ui.exports['./styles.css']).toBe('./src/styles/globals.css')
  const web = JSON.parse(await read('apps/web/package.json'))
  expect(web.dependencies['@workspace/ui']).toMatch(/^(workspace:)?\*$/)
  expect(web.dependencies['@fictjs/radix-ui']).toBeUndefined()
  expect(web.devDependencies['@tailwindcss/postcss']).toBeTruthy()
  expect(web.devDependencies['@fictjs/vite-plugin']).toBe('^0.40.1')
  expect(await read('apps/web/vite.config.ts')).not.toContain('@fictjs/hooks')
  expect(await read('apps/web/index.html')).toContain('dir="rtl"')
  expect(await read('apps/web/src/' + (template === 'vite' ? 'main.tsx' : 'entry-client.ts'))).toContain("import '@workspace/ui/styles.css'")
  expect(await read('apps/web/src/' + (template === 'vite' ? 'App.tsx' : 'routes/index.tsx'))).toContain("from '@workspace/ui/examples/button-group-example'")
  expect(await read('packages/ui/src/examples/button-group-example.tsx')).toContain("from '@workspace/ui/components/ui/tooltip'")
  expect(await read('packages/ui/fictcn.lock.json')).toContain('button-group-example')
  expect(await loadConfig(path.join(root(), 'packages/ui'))).toMatchObject({ style: 'mira', cssVariables: false })
  expect(await read('packages/ui/src/components/ui/button.tsx')).toContain('dark:bg-[oklch(')
  await expect(read('apps/web/fictcn.json')).rejects.toMatchObject({ code: 'ENOENT' })
  expect((await runDiff({ cwd: root() })).changed).toEqual([])
  expect((await runDiff({ cwd: path.join(root(), 'apps/web') })).changed).toEqual([])
})

it('keeps workspace staging isolated and accepts the explicit single-project option', async () => {
  await runInit({ ...options(), monorepo: true, dryRun: true })
  await expect(runInit({ ...options(), monorepo: true, components: ['invalid-item'] })).rejects.toThrow('Unknown registry')
  expect(await readdir(cwd)).toEqual(['package.json'])
  await main(['node', 'fictcn', 'init', '-n', 'demo', '--no-monorepo', '-c', cwd, '-s', '--skip-install'])
  expect(await read('src/App.tsx')).toContain('Count is')
})

it.each([false, true])('resolves local JSON from the requested cwd when staging a starter (monorepo %s)', async monorepo => {
  const file = path.join(cwd, 'welcome.json')
  await writeFile(file, JSON.stringify({
    name: 'local-greeting', type: 'registry:ui', envVars: { GREETING: 'Hello' },
    files: [{ path: 'greeting.tsx', type: 'registry:ui', content: 'export const Greeting = () => <span>Hello</span>' }],
  }))
  const project = { ...options(), monorepo, components: ['./welcome.json'] }
  await runInit({ ...project, dryRun: true })
  await expect(read('package.json')).rejects.toMatchObject({ code: 'ENOENT' })
  await runInit(project)
  const prefix = monorepo ? 'packages/ui/' : ''
  expect(await read(prefix + 'src/components/ui/greeting.tsx')).toContain('export const Greeting')
  expect(await read(prefix + '.env.local')).toBe('GREETING=Hello\n')
  expect(await read(prefix + 'fictcn.json')).not.toContain('.fictcn-new-')
  expect((await runDiff({ cwd: root() })).changed).toEqual([])
})

it.each(['kit', 'start', 'vite'] as const)('creates single and shared JavaScript projects for %s', async template => {
  for (const shared of [false, true]) {
    const name = shared ? 'workspace' : 'single'
    await main(['node', 'fictcn', 'init', '-t', template, '-n', name, '--javascript', '-c', cwd, '-s', '--skip-install',
      ...(shared ? ['--monorepo', 'button-group-example'] : ['sidebar-01'])])
    const project = path.join(cwd, name)
    const app = shared ? 'apps/web/' : ''
    const library = shared ? 'packages/ui/' : ''
    const file = (item: string) => readFile(path.join(project, item), 'utf8')
    expect(JSON.parse(await file(app + 'package.json')).devDependencies['@fictjs/vite-plugin']).toBe('^0.40.1')
    expect(await file(app + 'vite.config.js')).not.toContain('@fictjs/hooks')
    expect(JSON.parse(await file(app + 'jsconfig.json')).include).toContain('vite.config.js')
    const vite = template === 'vite'
    const entry = vite ? 'src/main.jsx' : 'src/entry-client.js'
    const page = await file(app + (vite ? 'src/App.jsx' : 'src/routes/index.jsx'))
    expect(page).toContain(shared ? '@workspace/ui/examples/button-group-example' : '/components/blocks/sidebar-01')
    expect(await file(app + 'index.html')).toContain('/' + entry)
    expect(await file(app + entry)).toContain(shared ? '@workspace/ui/styles.css' : './styles/globals.css')
    expect(await file(library + 'src/components/ui/button.jsx')).toContain('/lib/cn')
    if (template === 'kit') {
      expect(await file(app + 'vitest.config.js')).toContain('test/**/*.test.js')
      expect(await file(app + 'eslint.config.js')).toContain('globals: globals.browser')
      expect(JSON.parse(await file(app + 'package.json')).devDependencies.globals).toBeTruthy()
    }
    expect((await loadConfig(path.join(project, library))).tsx).toBe(false)
    expect((await runDiff({ cwd: path.join(project, app) })).changed).toEqual([])
    expect((await readdir(project, { recursive: true })).filter(file => /\.tsx?$/.test(file))).toEqual([])
  }
})
