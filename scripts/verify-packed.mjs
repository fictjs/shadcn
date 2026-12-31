import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { env, execPath, stdout } from 'node:process'
import { checkCliConsumer } from './lib/cli-consumer.mjs'
import { checkMcpConsumer } from './lib/mcp-consumer.mjs'

// Stay outside every workspace node_modules. Hoisted devDependencies can hide
// missing runtime dependencies and declarations from the generated TSX.
const root = path.resolve(import.meta.dirname, '..')
const cwd = mkdtempSync(path.join(tmpdir(), 'fictcn-packed-'))
const options = {
  cwd, stdio: 'inherit',
  env: { ...env, npm_config_audit: 'false', npm_config_fund: 'false', npm_config_ignore_scripts: 'true' },
}
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const write = (name, source) => writeFileSync(path.join(cwd, name), source)
const run = (...args) => execFileSync(execPath, args, options)
const install = (...args) => execFileSync('npm', ['install', '--ignore-scripts', ...args], options)
const cliPath = 'node_modules/@fictjs/shadcn/dist/bin/fictcn.js'
const cli = (...args) => run(cliPath, ...args)
const tsc = (...args) => run('node_modules/typescript/bin/tsc', '--strict', '--skipLibCheck', 'false', '--noEmit', '--types', 'node', ...args)
const pin = name => name + '@' + read(path.join(root, 'node_modules', name, 'package.json')).version

function readmeExamples(name, prefix = '') {
  const examples = []
  const readme = readFileSync(path.join(cwd, 'node_modules', name, 'README.md'), 'utf8')
  const snippets = [...readme.matchAll(/^```(tsx?)\n([\s\S]*?)\n```$/gm)]
  assert.ok(snippets.length, `Missing a standalone example for ${name}`)
  for (const [, extension, source] of snippets) {
    const file = `${prefix}readme-${path.basename(name)}-${examples.length}.${extension}`
    write(file, source + '\n')
    examples.push(file)
  }
  return examples
}

function pack(dir) {
  const result = execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', cwd, '--json'], {
    cwd: dir, encoding: 'utf8', env: options.env,
  })
  const [{ filename, files }] = JSON.parse(result)
  assert.ok(files.some(file => file.path === 'LICENSE'), 'Missing LICENSE in ' + filename)
  return './' + filename
}

try {
  write('package.json', JSON.stringify({ name: 'fictcn-packed-consumer', type: 'module', private: true }))
  install(pack(root), ...['fict', '@fictjs/runtime', 'typescript', '@types/node'].map(pin))
  assert.ok(existsSync(path.join(cwd, 'node_modules/.bin/fictcn')))
  cli('init')
  const fixture = read(path.join(root, 'test/fixtures/react-registry.json'))
  checkCliConsumer(cwd, cliPath, fixture.cliCommands)
  await checkMcpConsumer(cwd, cliPath, fixture.mcpTools)
  cli('add', 'card', 'aria-selection-demo', 'overlay-branches-demo', 'button-group-example', 'select-example', 'chart-example', 'use-chat-demo', 'tool-demo')
  cli('doctor')
  cli('diff')
  const quickStart = readmeExamples('@fictjs/shadcn', 'src/')
  tsc('--verbatimModuleSyntax')

  // Exercise the packed CLI's lazy JS transform before installing the
  // standalone registry package. Workspace hoisting must not supply it.
  cli('create', '--javascript', '--template', 'vite', '--name', 'javascript-app',
    '--preset', 'nova', '--no-css-variables', '--skip-install', 'input-group-button')
  const js = path.join(cwd, 'javascript-app')
  const config = read(path.join(js, 'fictcn.json'))
  assert.equal(config.tsx, false)
  assert.equal(config.cssVariables, false)
  assert.equal(read(path.join(js, 'jsconfig.json')).compilerOptions.allowJs, true)
  assert.ok(read(path.join(js, 'package.json')).dependencies['@fictjs/hooks'])
  for (const file of ['src/main.jsx', 'src/components/ui/input-group.jsx', 'src/lib/cn.js', 'src/examples/input-group-button.jsx']) {
    assert.ok(existsSync(path.join(js, file)), file)
    assert.ok(!existsSync(path.join(js, file.replace('.js', '.ts'))), file)
  }
  cli('diff', '-c', js)

  // Check standalone packages separately from the copied application.
  const dirs = readdirSync(path.join(root, 'packages')).map(name => path.join(root, 'packages', name))
    .filter(dir => existsSync(path.join(dir, 'package.json')) && !read(path.join(dir, 'package.json')).private)
  install(...dirs.map(pack), pin('@hugeicons/core-free-icons'))
  const entries = [root, ...dirs].flatMap(dir => {
    const { name } = read(path.join(dir, 'package.json'))
    const pkg = read(path.join(cwd, 'node_modules', name, 'package.json'))
    return Object.keys(pkg.exports).map(key => name + key.slice(1))
  })
  const modules = entries.filter(name => !/\.(css|json)$/.test(name))
  const reference = fixture.packageExports
  const contracts = Object.fromEntries(Object.entries(reference).map(([name, contract]) => [
    name.startsWith('@shadcn/react/')
      ? name.replace('@shadcn/react/', '@fictjs/shadcn-primitives/') : '@fictjs/' + name, contract,
  ]))
  const declarations = modules.map((name, index) => `export * as entry${index} from '${name}'`)
  for (const [name, { types }] of Object.entries(contracts)) {
    assert.ok(modules.includes(name), 'Missing public module ' + name)
    if (types.length) declarations.push(`export type { ${types.join(', ')} } from '${name}'`)
  }
  for (const ext of ['mts', 'cts']) write('consumer.' + ext, declarations.join('\n'))
  tsc('--target', 'es2022', '--module', 'node16', 'consumer.mts', 'consumer.cts')

  write('check.mjs', `
    import assert from 'node:assert/strict'
    import { existsSync } from 'node:fs'
    import { createRequire } from 'node:module'
    const require = createRequire(import.meta.url)
    for (const load of [name => import(name), require]) {
      const root = await load('@fictjs/shadcn')
      const registry = await load('@fictjs/shadcn/registry')
      assert.equal(root.getRegistry, registry.getRegistry)
      const index = await root.getShadcnRegistryIndex()
      assert.ok(index.some(item => item.name === 'button-group-example' && item.registryDependencies.includes('tooltip')))
      const catalog = await registry.getRegistry('@fict')
      const menu = catalog.items.find(item => item.name === 'navigation-menu')
      assert.ok(menu.dependencies.includes('@fictjs/floating-ui-dom'))
      assert.equal(menu.files[0].path, 'src/components/ui/navigation-menu.tsx')
      assert.equal(menu.files[0].content, undefined)
      const tree = await root.resolveTree(index, ['dialog'])
      assert.deepEqual(tree.map(item => item.name), ['dialog', 'component-icons', 'button', 'overlay-branches'])
      const manifests = await root.fetchTree('mira', tree)
      const branch = manifests.find(item => item.name === 'overlay-branches')
      assert.ok(branch.dependencies.includes('@fictjs/id'))
      assert.equal(branch.files[0].path, 'src/lib/primitives/overlay-branches.ts')
      assert.ok(branch.files[0].content.includes('function useOverlayBranch'))
      assert.ok(manifests[0].files[0].content.includes('primitives/overlay-branches'))
      assert.equal(await root.getItemTargetPath(root.DEFAULT_CONFIG, manifests[0]), 'src/components/ui')
      assert.equal((await registry.getPreset('MIRA')).base, 'fict')
      assert.ok((await root.getRegistryBaseColor('zinc')).cssVarsV4.dark.primary)
      assert.ok((await root.getRegistryIcons()).ChevronDownIcon.lucide)
      assert.ok((await root.getRegistryStyles()).some(style => style.name === 'mira'))
      const [button] = await root.getRegistryItems(['button'])
      assert.equal(button.name, 'button')
      for (const name of ['no-such-item', '@fict/no-such-item']) {
        await assert.rejects(root.getRegistryItems([name]), registry.RegistryItemNotFoundError)
      }
    }
    for (const name of ['@fictjs/shadcn/utils', '@fictjs/shadcn-registry/transform']) {
      const tsx = 'export const Demo = (x: string) => <p>{x}</p>'
      const jsx = 'export const Demo = (x) => <p>{x}</p>'
      assert.equal((await import(name)).transformJsx(tsx), jsx)
      assert.equal(require(name).transformJsx(tsx), jsx)
    }
    for (const name of ${JSON.stringify(entries)}) assert.ok(existsSync(require.resolve(name)), name)
    const contracts = ${JSON.stringify(contracts)}
    const keys = mod => Object.keys(mod).filter(key => !['default', '__esModule'].includes(key)).sort()
    for (const name of ${JSON.stringify(modules)}) {
      const esm = await import(name)
      const cjs = require(name)
      assert.deepEqual(keys(esm), keys(cjs), name)
      const contract = contracts[name]
      if (contract) {
        for (const key of contract.values) assert.ok(Object.hasOwn(esm, key), name + '.' + key)
        for (const [group, members] of Object.entries(contract.members)) {
          for (const part of members) {
            for (const entry of [esm, cjs]) assert.equal(typeof entry[group][part], 'function', group + '.' + part)
          }
        }
      }
      for (const key of keys(esm)) assert.equal(typeof esm[key], typeof cjs[key], name + '.' + key)
    }
  `)
  run('check.mjs')

  // Check the examples delivered with each tarball, including optional
  // imports, only after testing the public declarations in isolation.
  const examples = []
  for (const dir of dirs) {
    const { name } = read(path.join(dir, 'package.json'))
    examples.push(...readmeExamples(name))
  }
  install(...['@shadcn/helpers', '@tanstack/table-core', 'lucide', 'zod'].map(pin))
  tsc('--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler',
    '--jsx', 'react-jsx', '--jsxImportSource', 'fict', '--verbatimModuleSyntax', ...examples)
  stdout.write(`Verified ${quickStart.length + examples.length} installed README examples\n`)
  stdout.write(`Verified ${dirs.length + 1} tarballs, ${entries.length} public paths and ${modules.length} ESM/CJS pairs\n`)
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
