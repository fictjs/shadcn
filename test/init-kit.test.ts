import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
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

it('upgrades the unmodified Kit Tailwind 3 scaffold and keeps a single stylesheet', async () => {
  await scaffold(true)
  const original = await read(entry)
  const config = await read('postcss.config.cjs')
  await runInit({ ...options(), dryRun: true })
  expect(await read('postcss.config.cjs')).toBe(config)
  expect(await read('src/styles.css')).toContain('@tailwind base')
  await runInit({ ...options(), preset: 'nova', components: ['button', 'theme-stone'] })
  expect(await read(entry)).toBe(original)
  expect((await loadConfig(cwd)).css).toBe('src/styles.css')
  const css = await read('src/styles.css')
  expect(css).toContain('@config "../tailwind.config.ts"')
  expect(css).toContain('@import "tailwindcss"')
  expect(css).toContain('theme-stone.css')
  expect(css).not.toContain('@tailwind base')
  expect(await read('postcss.config.cjs')).toContain("'@tailwindcss/postcss': { base: module.path }")
  expect(await read('tailwind.config.ts')).toContain("darkMode: 'class'")
  await expect(read('postcss.config.mjs')).rejects.toMatchObject({ code: 'ENOENT' })
  await expect(read('src/styles/globals.css')).rejects.toMatchObject({ code: 'ENOENT' })
  await runInit(options())
  expect(await read('src/styles.css')).toBe(css)
  expect((await runDiff({ cwd })).changed).toEqual([])
})

it.each(['src/styles.css', 'tailwind.config.ts', 'postcss.config.cjs'])('protects custom Kit %s during migration', async file => {
  await scaffold(true)
  const original = await read(file) + '\n/* my addition */\n'
  await write(file, original)
  await expect(runInit(options())).rejects.toThrow('Upgrade to Tailwind CSS 4')
  expect(await read(file)).toBe(original)
  await expect(read('fictcn.json')).rejects.toMatchObject({ code: 'ENOENT' })
})

it('detects JavaScript Kit apps without creating a competing TypeScript entry', async () => {
  await scaffold()
  const original = await read(entry)
  for (const [from, to] of [
    [entry, 'src/entry-client.js'], ['fict.config.ts', 'fict.config.mjs'], ['tsconfig.json', 'jsconfig.json'],
  ]) await rename(path.join(cwd, from), path.join(cwd, to))
  await runInit(options())
  expect((await loadConfig(cwd)).tsx).toBe(false)
  expect(JSON.parse(await read('jsconfig.json')).compilerOptions.paths).toEqual({ '~/*': ['./src/*'] })
  expect(await read('src/components/ui/button.jsx')).toContain('~/lib/cn')
  await runInit(options())
  expect(await read('src/entry-client.js')).toBe("import './styles/globals.css'\n" + original)
  await expect(read(entry)).rejects.toMatchObject({ code: 'ENOENT' })
  expect((await runDiff({ cwd })).changed).toEqual([])
})
