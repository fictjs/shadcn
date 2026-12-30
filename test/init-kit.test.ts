import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { scaffoldProject } from '@fictjs/create-fict'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { loadConfig, runDiff, runInit } from '../src'

let parent: string
let cwd: string
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
const write = (file: string, content: string) => writeFile(path.join(cwd, file), content)
const options = () => ({ cwd, skipInstall: true, silent: true, components: ['button'] })
const entry = 'src/entry-client.ts'
const scaffold = (tailwind = false) => scaffoldProject(cwd, { yes: true, adapter: 'node', tailwind })

beforeEach(async () => {
  parent = await mkdtemp(path.join(tmpdir(), 'fictcn-kit-'))
  cwd = path.join(parent, 'example')
})
afterEach(() => rm(parent, { recursive: true, force: true }))

it('uses the Kit alias and loads globals in a create-fict project only once', async () => {
  await scaffold()
  const original = await read(entry)
  await runInit({ ...options(), dryRun: true })
  expect(await read(entry)).toBe(original)
  await expect(read('fictcn.json')).rejects.toMatchObject({ code: 'ENOENT' })
  await runInit(options())
  expect((await loadConfig(cwd)).aliases.base).toBe('~')
  expect(JSON.parse(await read('tsconfig.json')).compilerOptions.paths).toEqual({ '~/*': ['./src/*'] })
  expect(await read('src/components/ui/button.tsx')).toContain('~/lib/cn')
  await runInit(options())
  expect(await read(entry)).toBe("import './styles/globals.css'\n" + original)
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it('retains customized Kit entries, other aliases and explicit fictcn settings', async () => {
  await scaffold()
  const custom = "import './app.css'\n" + await read(entry)
  await write(entry, custom)
  const tsconfig = JSON.parse(await read('tsconfig.json'))
  tsconfig.compilerOptions.paths = { '@/*': ['./app/*'] }
  await write('tsconfig.json', JSON.stringify(tsconfig))
  await runInit(options())
  expect(await read(entry)).toBe(custom)
  expect(JSON.parse(await read('tsconfig.json')).compilerOptions.paths).toEqual({ '@/*': ['./app/*'], '~/*': ['./src/*'] })
  await write('fictcn.json', '{"aliases":{"base":"#app"}}')
  await runInit({ ...options(), components: [] })
  expect((await loadConfig(cwd)).aliases.base).toBe('#app')
})

it('rejects a conflicting Kit alias before writing to an existing project', async () => {
  await scaffold()
  const original = await read(entry)
  const config = '{"compilerOptions":{"paths":{"~/*":["./other/*"]}}}'
  await write('tsconfig.json', config)
  await expect(runInit(options())).rejects.toThrow('Kit expects')
  expect(await read('tsconfig.json')).toBe(config)
  expect(await read(entry)).toBe(original)
  await expect(read('fictcn.json')).rejects.toMatchObject({ code: 'ENOENT' })
})
