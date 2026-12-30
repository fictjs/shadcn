import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocked = vi.hoisted(() => ({
  runInit: vi.fn(),
  runAdd: vi.fn(),
  runDiff: vi.fn(),
  runUpdate: vi.fn(),
  runRemove: vi.fn(),
  runDoctor: vi.fn(),
  runListFromRegistry: vi.fn(),
  runSearchFromRegistry: vi.fn(),
  runBlocksInstall: vi.fn(),
  runThemeApply: vi.fn(),
}))

vi.mock('../src/commands/init', () => ({ runInit: mocked.runInit }))
vi.mock('../src/commands/add', () => ({ runAdd: mocked.runAdd }))
vi.mock('../src/commands/diff', () => ({ runDiff: mocked.runDiff }))
vi.mock('../src/commands/update', () => ({ runUpdate: mocked.runUpdate }))
vi.mock('../src/commands/remove', () => ({ runRemove: mocked.runRemove }))
vi.mock('../src/commands/doctor', () => ({ runDoctor: mocked.runDoctor }))
vi.mock('../src/commands/list', () => ({
  runListFromRegistry: mocked.runListFromRegistry,
}))
vi.mock('../src/commands/search', () => ({ runSearchFromRegistry: mocked.runSearchFromRegistry }))
vi.mock('../src/commands/blocks', () => ({ runBlocksInstall: mocked.runBlocksInstall }))
vi.mock('../src/commands/theme', () => ({ runThemeApply: mocked.runThemeApply }))

import reference from './fixtures/react-registry.json'
import pkg from '../package.json'
import { buildCreateInstallCommand, createCatalog, createFontOptions, installThemes } from '../apps/v4/src/create-catalog'
import { namedPresets, readCreateDesign } from '../apps/v4/src/create-design'
import { getBuiltinExample } from '../src/registry/examples'
import { main } from '../src/cli/main'
import { getBuiltinBlock, getBuiltinComponent, getBuiltinTheme } from '../src/registry'

async function runCreateCommand(line: string) {
  const argv = line.split(' ')
  expect(argv[0]).toBe('fictcn')
  await main(['node', ...argv])
}

describe('CLI main command routing', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocked.runDiff.mockResolvedValue({ changed: [], patches: [] })
    mocked.runDoctor.mockResolvedValue({ ok: true, issues: [] })
    mocked.runListFromRegistry.mockResolvedValue('remote-list-output')
    mocked.runSearchFromRegistry.mockResolvedValue('remote-search-output')
    process.exitCode = undefined
  })

  afterEach(() => {
    process.exitCode = undefined
  })

  it('prints the version with -v without shadowing verbose registry builds', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    try {
      await main(['node', 'fictcn', '-v'])
      expect(log).toHaveBeenCalledWith(pkg.version)
      await expect(main(['node', 'fictcn', 'build', 'non-existent.json', '-v', '--dry-run']))
        .rejects.toThrow('non-existent.json')
    } finally {
      log.mockRestore()
    }
  })

  it('routes add command arguments and flags', async () => {
    await main(['node', 'fictcn', 'add', 'button', 'dialog', '--overwrite', '--skip-install', '--dry-run'])

    expect(mocked.runAdd).toHaveBeenCalledWith({
      components: ['button', 'dialog'],
      overwrite: true,
      skipInstall: true,
      dryRun: true,
    })
  })

  it('routes the all-components shortcut without positional arguments', async () => {
    await main(['node', 'fictcn', 'add', '-a', '-o', '--dry-run'])
    expect(mocked.runAdd).toHaveBeenCalledWith({
      components: [], all: true, overwrite: true, skipInstall: false, dryRun: true,
    })
  })

  it('routes a project path before or after the command without changing process state', async () => {
    const cwd = process.cwd()
    await main(['node', 'fictcn', '-c', './one', 'init', '--dry-run'])
    await main(['node', 'fictcn', 'add', 'select-example', '--cwd', './two', '--skip-install'])
    await main(['node', 'fictcn', 'blocks', 'add', 'login-01', '-c', './three'])
    expect(mocked.runInit).toHaveBeenCalledWith(expect.objectContaining({ cwd: './one' }))
    expect(mocked.runAdd).toHaveBeenCalledWith(expect.objectContaining({ cwd: './two' }))
    expect(mocked.runBlocksInstall).toHaveBeenCalledWith(expect.objectContaining({ cwd: './three' }))
    expect(process.cwd()).toBe(cwd)
  })

  it('keeps create and init equivalent for new projects', async () => {
    for (const command of ['init', 'create']) {
      await main(['node', 'fictcn', command, 'button-demo', '-t', 'vite', '-n', 'studio', '-j', '--dry-run'])
    }
    expect(mocked.runInit).toHaveBeenCalledTimes(2)
    expect(mocked.runInit.mock.calls[1]).toEqual(mocked.runInit.mock.calls[0])
    expect(mocked.runInit).toHaveBeenCalledWith(expect.objectContaining({
      components: ['button-demo'], name: 'studio', template: 'vite', tsx: false, dryRun: true,
    }))
  })

  it('uses the Fict documentation for both names of the Fict Radix base', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    try {
      for (const base of ['fict', 'radix']) {
        await main(['node', 'fictcn', 'init', '--base', base, '--dry-run'])
        await main(['node', 'fictcn', 'docs', '-b', base, 'button-group-example', '--json'])
        expect(JSON.parse(log.mock.calls.at(-1)![0])).toMatchObject({
          base: 'fict', results: [{
            component: 'button-group-example', base: 'fict',
            links: { docs: 'https://fictjs.github.io/shadcn/docs/components/fict/button-group' },
          }],
        })
      }
      expect(mocked.runInit).toHaveBeenCalledTimes(2)
    } finally {
      log.mockRestore()
    }
  })

  it('routes init and update command flags', async () => {
    await main(['node', 'fictcn', 'init', '--force', '--skip-install', '--dry-run'])
    expect(mocked.runInit).toHaveBeenCalledWith({
      force: true,
      skipInstall: true,
      dryRun: true,
    })

    await main(['node', 'fictcn', 'update', 'button', '--force', '--skip-install', '--dry-run'])
    expect(mocked.runUpdate).toHaveBeenCalledWith({
      components: ['button'],
      force: true,
      skipInstall: true,
      dryRun: true,
    })
  })

  it('routes blocks add and theme apply commands', async () => {
    await main(['node', 'fictcn', 'blocks', 'add', 'auth/login-form', '--overwrite', '--skip-install', '--dry-run'])
    expect(mocked.runBlocksInstall).toHaveBeenCalledWith({
      blocks: ['auth/login-form'],
      overwrite: true,
      skipInstall: true,
      dryRun: true,
    })

    await main(['node', 'fictcn', 'theme', 'apply', 'theme-slate', '--overwrite', '--dry-run'])
    expect(mocked.runThemeApply).toHaveBeenCalledWith({
      themes: ['theme-slate'],
      overwrite: true,
      dryRun: true,
    })
  })

  it('maps each featured React example route to an installable Fict application', () => {
    for (const slug of reference.showcases) {
      const target = createCatalog.example.find(item => item.id === slug)
      expect(target, slug).toMatchObject({ key: 'example:' + slug, block: slug + '-01' })
      expect(getBuiltinBlock(slug + '-01'), slug).toBeTruthy()
    }
  })

  it('accepts every Create page command with a real builtin theme and target', async () => {
    const items = Object.values(createCatalog).flat()
    expect(items).toHaveLength(92 + 791 + reference.showcases.length + 166)
    expect(new Set(items.map(item => item.key))).toHaveProperty('size', items.length)
    expect(installThemes).toHaveLength(32)
    for (const [index, item] of items.entries()) {
      const component = item.kind === 'component'
      const example = item.kind === 'example' && !item.block
      const id = item.block ?? item.id
      expect(component ? getBuiltinComponent(id) : example ? getBuiltinExample(id) : getBuiltinBlock(id)).toMatchObject({ name: id })

      // Exercise each install target and rotate through every available theme.
      const { name } = installThemes[index % installThemes.length]
      vi.clearAllMocks()
      expect(getBuiltinTheme(name)).toMatchObject({ name })
      const font = createFontOptions[index % createFontOptions.length].name
      const lines = buildCreateInstallCommand(item, name, font).split('\n')
      expect(lines).toHaveLength(3)
      for (const line of lines) await runCreateCommand(line)
      expect(mocked.runInit).toHaveBeenCalledWith(expect.objectContaining({ font }))
      expect(mocked.runThemeApply).toHaveBeenCalledWith(expect.objectContaining({ themes: [name] }))
      if (component || example) {
        expect(mocked.runAdd).toHaveBeenCalledWith(expect.objectContaining({ components: [id] }))
      } else {
        expect(mocked.runBlocksInstall).toHaveBeenCalledWith(expect.objectContaining({ blocks: [id] }))
      }
    }
  })

  it.each(namedPresets)('round-trips the $title design from Create through the CLI', async ({ name, code }) => {
    const design = readCreateDesign(new URLSearchParams({ preset: name, rtl: 'true', pointer: 'true' }))
    const lines = buildCreateInstallCommand(createCatalog.component[0], 'theme-default', 'inter', design).split('\n')
    expect(lines).toHaveLength(2)
    for (const line of lines) await runCreateCommand(line)
    expect(mocked.runInit).toHaveBeenCalledWith(expect.objectContaining({ preset: code, rtl: true, pointer: true }))
    expect(mocked.runThemeApply).not.toHaveBeenCalled()
    expect(mocked.runAdd).toHaveBeenCalledWith(expect.objectContaining({ components: ['button'] }))
  })

  it('routes remove alias uninstall', async () => {
    await main(['node', 'fictcn', 'uninstall', 'button', 'theme-slate', '--force', '--dry-run'])

    expect(mocked.runRemove).toHaveBeenCalledWith({
      entries: ['button', 'theme-slate'],
      force: true,
      dryRun: true,
    })
  })

  it('accepts diff confirmation flags without changing the requested entries', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    try {
      await main(['node', 'fictcn', 'diff', '--yes'])
      await main(['node', 'fictcn', 'diff', 'button', '-y'])
      expect(mocked.runDiff).toHaveBeenNthCalledWith(1, { components: [] })
      expect(mocked.runDiff).toHaveBeenNthCalledWith(2, { components: ['button'] })
    } finally {
      log.mockRestore()
    }
  })

  it('prints empty diff hint when no patches are returned', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await main(['node', 'fictcn', 'diff', 'button'])

    expect(mocked.runDiff).toHaveBeenCalledWith({ components: ['button'] })
    expect(logSpy).toHaveBeenCalledWith('No registry drift detected.')
    logSpy.mockRestore()
  })

  it('prints diff patches when drift exists', async () => {
    mocked.runDiff.mockResolvedValue({
      changed: ['button'],
      patches: ['@@ -1 +1 @@\n-old\n+new'],
    })
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await main(['node', 'fictcn', 'diff', 'button'])

    expect(logSpy).toHaveBeenCalledWith('@@ -1 +1 @@\n-old\n+new')
    logSpy.mockRestore()
  })

  it('prints empty search hint when no remote matches are returned', async () => {
    mocked.runSearchFromRegistry.mockResolvedValue('')
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await main(['node', 'fictcn', 'search', 'nope'])

    expect(mocked.runSearchFromRegistry).toHaveBeenCalledWith('nope', {
      registry: undefined,
    })
    expect(logSpy).toHaveBeenCalledWith('No registry entries matched the query.')
    logSpy.mockRestore()
  })

  it('sets non-zero exit code when doctor reports errors', async () => {
    mocked.runDoctor.mockResolvedValue({ ok: false, issues: [] })

    await main(['node', 'fictcn', 'doctor'])

    expect(process.exitCode).toBe(1)
  })

  it('routes remote list command options and prints output', async () => {
    mocked.runListFromRegistry.mockResolvedValue('[{"kind":"component","name":"button"}]')
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await main([
      'node',
      'fictcn',
      'list',
      '--type',
      'components',
      '--registry',
      'https://example.com/registry',
      '--json',
    ])

    expect(mocked.runListFromRegistry).toHaveBeenCalledWith({
      json: true,
      type: 'components',
      registry: 'https://example.com/registry',
    })
    expect(logSpy).toHaveBeenCalledWith('[{"kind":"component","name":"button"}]')
    logSpy.mockRestore()
  })

  it('routes blocks list and theme list through the same project registry as add', async () => {
    mocked.runListFromRegistry
      .mockResolvedValueOnce('block-list-output')
      .mockResolvedValueOnce('theme-list-output')
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

    await main(['node', 'fictcn', 'blocks', 'list'])
    await main(['node', 'fictcn', 'theme', 'list'])

    expect(mocked.runListFromRegistry).toHaveBeenNthCalledWith(1, { type: 'blocks' })
    expect(mocked.runListFromRegistry).toHaveBeenNthCalledWith(2, { type: 'themes' })
    expect(logSpy).toHaveBeenNthCalledWith(1, 'block-list-output')
    expect(logSpy).toHaveBeenNthCalledWith(2, 'theme-list-output')
    logSpy.mockRestore()
  })
})
