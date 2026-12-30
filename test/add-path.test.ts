import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { loadLock, runAdd, runAddPreview, runApply, runDiff, runInit, runRemove, runUpdate, runView } from '../src'
import { main } from '../src/cli/main'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-path-'))
  await writeFile(path.join(cwd, 'package.json'), '{}')
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it('installs into a custom directory and rewrites imports during later operations', async () => {
  const directory = 'src/shop/ui'
  const options = { cwd, components: ['select'], skipInstall: true, path: directory }
  const preview = await runAddPreview({ ...options, view: 'select.tsx' })
  expect(preview).toMatch(/from ['"]\.\/direction['"]/)
  expect(preview).toMatch(/from ['"]\.\/component-icons['"]/)
  expect(await readdir(cwd)).toEqual(['package.json'])
  await runInit({ cwd, skipInstall: true })
  await main(['node', 'fictcn', '-c', cwd, 'add', 'select', '-p', directory, '--skip-install'])
  const file = directory + '/select.tsx'
  expect(preview).toContain(await read(file))
  expect((await loadLock(cwd)).components.select.targets).toEqual({ 'src/components/ui/select.tsx': file })
  expect((await runView({ cwd, items: ['select'] }))[0].files[0].path).toBe(file)
  expect((await runDiff({ cwd })).changed).toEqual([])
  await runApply({ cwd, style: 'nova', skipInstall: true })
  expect(await read(file)).toMatch(/from ['"]\.\/component-icons['"]/)
  const changed = await read(file)
  await writeFile(path.join(cwd, file), 'edited')
  expect((await runUpdate({ cwd, skipInstall: true })).skipped).toEqual(['select'])
  await runUpdate({ cwd, force: true, skipInstall: true })
  expect(await read(file)).toEqual(changed)
  await runAdd({ cwd, components: ['select-demo'], skipInstall: true })
  expect(await read('src/examples/select-demo.tsx')).toMatch(/from ['"]\.\.\/shop\/ui\/select['"]/)
  expect((await runDiff({ cwd })).changed).toEqual([])
  await runRemove({ cwd, entries: ['select'] })
  await expect(read(file)).rejects.toMatchObject({ code: 'ENOENT' })
  await expect(read('src/components/ui/select.tsx')).rejects.toMatchObject({ code: 'ENOENT' })
})

it('renames only the primary file and keeps already installed dependencies in place', async () => {
  await runAdd({ cwd, components: ['direction'], skipInstall: true })
  await runAdd({ cwd, components: ['select'], path: 'custom/choice.tsx', skipInstall: true })
  expect(await read('custom/choice.tsx')).toMatch(/from ['"]@\/components\/ui\/direction['"]/)
  expect(await read('src/lib/component-icons.ts')).toContain('SelectorIcon')
  expect((await runDiff({ cwd })).changed).toEqual([])
  await expect(runAdd({ cwd, components: ['select'], path: 'other/ui', skipInstall: true })).rejects.toThrow('Already installed')
})

it('rejects ambiguous and escaping paths before writing a project', async () => {
  const options = { cwd, components: ['card', 'badge'], skipInstall: true }
  await expect(runAdd({ ...options, path: '../outside' })).rejects.toThrow('escapes project root')
  await expect(runAdd({ ...options, path: 'custom.tsx' })).rejects.toThrow('single registry item')
  expect(await readdir(cwd)).toEqual(['package.json'])
})
