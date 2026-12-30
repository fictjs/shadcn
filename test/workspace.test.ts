import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { afterEach, beforeEach, expect, it } from 'vitest'

import { DEFAULT_CONFIG, runAdd, runDiff, runInit } from '../src'
import { detectPackageManager, findPackageRoot, findProjectRoot } from '../src/core/project'
import { runMcpInit } from '../src/commands/mcp-init'

let base: string
let root: string
let web: string
let ui: string
const save = (dir: string, pkg: object) => writeFile(path.join(dir, 'package.json'), JSON.stringify(pkg))
const workspace = { workspaces: ['apps/*', 'packages/*'], fictcn: { ui: 'packages/ui' } }

beforeEach(async () => {
  base = await mkdtemp(path.join(tmpdir(), 'fict-workspaces-'))
  root = path.join(base, 'work')
  web = path.join(root, 'apps/web')
  ui = path.join(root, 'packages/ui')
  await mkdir(path.join(web, 'src'), { recursive: true })
  await mkdir(ui, { recursive: true })
  await save(root, workspace)
  await save(web, { name: 'web', dependencies: { '@workspace/ui': 'workspace:*' } })
  await save(ui, { name: '@workspace/ui' })
  await writeFile(path.join(ui, 'fictcn.json'), JSON.stringify({ ...DEFAULT_CONFIG, aliases: { base: '@workspace/ui' } }))
})
afterEach(async () => { await rm(base, { recursive: true, force: true }) })

it('resolves CLI commands from the workspace root and a consuming package', async () => {
  await writeFile(path.join(root, 'yarn.lock'), '')
  expect(await detectPackageManager(ui)).toBe('yarn')
  expect(await findProjectRoot(web)).toBe(ui)
  expect(await findProjectRoot(root)).toBe(ui)
  expect(await findProjectRoot(ui)).toBe(ui)
  await runInit({ cwd: root, skipInstall: true, silent: true })
  await runAdd({ cwd: path.join(web, 'src'), components: ['button'], skipInstall: true, silent: true })
  expect(await readFile(path.join(ui, 'src/components/ui/button.tsx'), 'utf8')).toContain('@workspace/ui/lib/cn')
  expect((await runDiff({ cwd: root })).changed).toEqual([])
  expect(await findPackageRoot(web)).toBe(web)
  await runMcpInit({ cwd: root, client: 'cursor', skipInstall: true, silent: true })
  expect(await readFile(path.join(root, '.cursor/mcp.json'), 'utf8')).toContain('fictcn')
})

it('keeps local configs, unrelated packages and workspaces without an explicit UI target independent', async () => {
  await save(root, { workspaces: { packages: ['apps/web', 'packages/ui'] } })
  expect(await findProjectRoot(web)).toBe(web)
  expect(await findProjectRoot(root)).toBe(root)
  await save(root, workspace)
  await save(web, { name: 'unrelated' })
  expect(await findProjectRoot(web)).toBe(web)
  await save(web, { devDependencies: { '@workspace/ui': '*' } })
  expect(await findProjectRoot(web)).toBe(ui)
  await writeFile(path.join(web, 'fictcn.json'), '{}')
  expect(await findProjectRoot(web)).toBe(web)
  await save(root, { workspaces: ['apps/web'], fictcn: { ui: 'packages/ui' } })
  await expect(findProjectRoot(root)).rejects.toThrow('workspace')
})

it('rejects missing, undeclared or escaping UI packages before any writes', async () => {
  await symlink(base, path.join(root, 'packages/outside'), 'junction')
  for (const dir of ['../', 'packages/outside', 'packages/empty', 'apps/web', '']) {
    await save(root, { ...workspace, fictcn: { ui: dir } })
    await expect(runInit({ cwd: root, skipInstall: true, silent: true })).rejects.toThrow(/escapes|fictcn.ui/)
  }
})
