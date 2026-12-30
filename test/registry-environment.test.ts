import { link, mkdir, mkdtemp, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseEnv } from 'node:util'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { runAdd, runDiff, runRemove, runUpdate, runView } from '../src'
import { runAddPreview } from '../src/commands/add-preview'
import { buildRegistry, resolveRegistryItems } from '../src/registry-api'

let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const put = (file: string, value: object | string) => writeFile(path.join(cwd, file),
  typeof value === 'string' ? value : JSON.stringify(value))
const manifest = (items: object[]) => put('registry.json', { name: 'demo', homepage: 'https://demo.example', items })
const options = () => ({ cwd, components: ['app'], skipInstall: true })
const app = { name: 'app', type: 'registry:item' }
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-env-'))
  await put('package.json', {})
  await put('fictcn.json', { registry: pathToFileURL(path.join(cwd, 'registry.json')).href })
})
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(cwd, { recursive: true, force: true })
})

it('preserves registry defaults through build and resolution, appends only missing keys and never owns the file', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const base = { ...app, name: 'base', envVars: { MODE: 'a', NAME: '', URL: 'https://app.example?a=1#contact' } }
  const item = { ...app, registryDependencies: ['base'], envVars: { MODE: 'new value', NOTE: "don't", PATH_PREFIX: '/api' } }
  await manifest([base, item])
  await buildRegistry({ cwd })
  await put('fictcn.json', { registry: pathToFileURL(path.join(cwd, 'public/r')).href })
  const vars = { ...base.envVars, ...item.envVars }
  expect(await runView({ cwd, items: ['app'] })).toMatchObject([item])
  expect((await resolveRegistryItems(['app'], { cwd })).envVars).toEqual(vars)
  const preview = await runAddPreview({ ...options(), diff: true })
  expect(preview).toContain('MODE=<redacted>')
  expect(preview).not.toContain(vars.MODE)
  await runAdd({ ...options(), dryRun: true })
  await expect(read('.env.local')).rejects.toMatchObject({ code: 'ENOENT' })
  await runAdd(options())
  const created = await read('.env.local')
  expect(parseEnv(created)).toEqual(vars)
  if (process.platform !== 'win32') expect((await stat(path.join(cwd, '.env.local'))).mode & 0o077).toBe(0)
  await runAdd(options())
  expect(await read('.env.local')).toBe(created)
  expect((await runDiff({ cwd })).changed).toEqual([])
  expect(await runAddPreview({ ...options(), diff: true })).toBe('No changes.')
  expect(await read('fictcn.lock.json')).not.toMatch(/\.env|new value|MODE/)
  expect(JSON.stringify(log.mock.calls)).not.toContain(vars.MODE)
  await runRemove({ cwd, entries: ['app', 'base'] })
  expect(await read('.env.local')).toBe(created)
})

it('keeps comments, exports, blank values and CRLF across updates, force, dry runs and file filters', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  const previous = '# private\r\nexport KEY=owner-secret\r\nBLANK=\r\nOTHER="one\r\ntwo"'
  await put('.env', previous)
  await put('.env.development', 'HOST=private\n')
  await manifest([{ ...app, envVars: { KEY: '', BLANK: 'other', HOST: 'server', OTHER: 'value', PORT: '80' } }])
  const preview = await runAddPreview({ ...options(), view: '.env' })
  expect(preview).toBe('--- .env\nPORT=<redacted>\n')
  await runAdd({ ...options(), overwrite: true })
  const installed = previous + '\r\nPORT=80\r\n'
  expect(await read('.env')).toBe(installed)
  await manifest([{ ...app, envVars: { PORT: '8080', TOKEN: 'public-default' } }])
  const diff = await runDiff({ cwd })
  expect(diff.changed).toEqual(['app'])
  expect(diff.patches.join('')).toContain('+TOKEN=<redacted>')
  await runUpdate({ ...options(), dryRun: true })
  expect(await read('.env')).toBe(installed)
  await runUpdate({ ...options(), force: true })
  expect(await read('.env')).toBe(installed + 'TOKEN=public-default\r\n')
  expect(JSON.stringify([diff, log.mock.calls, await read('fictcn.lock.json')])).not.toMatch(/owner-secret|public-default/)
})

it('merges registry:file environment targets only for installed groups, even with overwrite', async () => {
  const files = [
    { path: 'defaults', type: 'registry:file', target: 'app/.env.test', content: 'KEY=override\nEXTRA=1' },
    { path: 'main', type: 'registry:file', target: 'main.ts', content: 'export {}' },
  ]
  await manifest([{ ...app, files, envVars: { APP: 'settings' } }])
  await put('main.ts', '// custom')
  await mkdir(path.join(cwd, 'app'))
  await put('app/.env.test', 'KEY=local-secret\n')
  expect((await runAdd(options())).skipped).toEqual(['app'])
  await expect(read('.env.local')).rejects.toMatchObject({ code: 'ENOENT' })
  expect(await read('app/.env.test')).toBe('KEY=local-secret\n')
  expect(await runAddPreview({ ...options(), diff: 'app/.env.test' })).not.toContain('local-secret')
  await runAdd({ ...options(), overwrite: true })
  expect(await read('app/.env.test')).toBe('KEY=local-secret\nEXTRA=1\n')
  expect(await read('.env.local')).toBe('APP=settings\n')
  await runRemove({ cwd, entries: ['app'] })
  expect(await read('app/.env.test')).toBe('KEY=local-secret\nEXTRA=1\n')
})

it.each([{ 'X=1\nY': '' }, { KEY: 'one\nTWO=2' }, { KEY: '${PRIVATE}' }, { KEY: 1 }])(
  'refuses invalid environment declarations before installing files', async envVars => {
    await manifest([{ ...app, envVars, files: [{ path: 'main.ts', type: 'registry:lib', content: 'export {}' }] }])
    await expect(buildRegistry({ cwd })).rejects.toThrow(/envVars/)
    await expect(runAdd(options())).rejects.toThrow(/envVars/)
    await expect(read('fictcn.lock.json')).rejects.toMatchObject({ code: 'ENOENT' })
  },
)

it.each(['symbolic', 'hard'])('does not append to a %s link', async kind => {
  await manifest([{ ...app, envVars: { DEMO: '' } }])
  await put('target', 'KEEP=1')
  await (kind === 'hard' ? link : symlink)(path.join(cwd, 'target'), path.join(cwd, '.env'))
  await expect(runAdd(options())).rejects.toThrow(/regular environment/)
  expect(await read('target')).toBe('KEEP=1')
})
