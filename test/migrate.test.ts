import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { loadConfig, runDiff, runInit, runMigrate } from '../src'
import { main } from '../src/cli/main'

let cwd: string
const options = () => ({ cwd, yes: true, skipInstall: true, silent: true })
const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
async function put(file: string, data: string) {
  await mkdir(path.dirname(path.join(cwd, file)), { recursive: true })
  await writeFile(path.join(cwd, file), data)
}
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-migrate-'))
  await put('package.json', '{"dependencies":{"clsx":"2.1.1"}}')
})
afterEach(async () => { await rm(cwd, { recursive: true, force: true }) })

it('supports import globs, keeps unrelated sources intact and is idempotent', async () => {
  const original = "import c from 'clsx'\nexport const value = c('item')\n"
  await put('src/util.ts', original)
  await put('node_modules/example/util.ts', original)
  await put('demo/util.ts', original)
  const job = { ...options(), migration: 'cn', path: 'src/**/*.ts' }
  const preview = await runMigrate({ ...job, dryRun: true })
  expect(preview.files).toEqual(['src/util.ts'])
  expect(preview.dependencies).toEqual(['cn@0.5.2'])
  expect(await read('src/util.ts')).toBe(original)
  await main(['node', 'fictcn', '-c', cwd, 'migrate', 'cn', job.path, '--skip-install', '-y'])
  expect(await read('src/util.ts')).toContain("import { clsx as c } from 'cn'")
  expect(await read('demo/util.ts')).toBe(original)
  expect((await runMigrate(job)).files).toEqual([])
  await runMigrate({ ...job, path: undefined })
  expect(await read('node_modules/example/util.ts')).toBe(original)
  expect(await read('package.json')).toContain('clsx')
  await expect(runMigrate({ ...job, path: '../outside' })).rejects.toThrow('project-relative')
})

it('preflights the entire selected directory before applying Radix edits', async () => {
  const original = "import * as Legacy from '@fictjs/accordion'\n"
  await put('app/field.tsx', original)
  await put('app/z.tsx', original + 'const =')
  const job = { ...options(), migration: 'radix', path: 'app' }
  await expect(runMigrate(job)).rejects.toThrow('Unable to parse app/z.tsx')
  expect(await read('app/field.tsx')).toBe(original)
  await put('app/z.tsx', "import { Root } from '@fictjs/accordion'\n")
  const report = await runMigrate(job)
  expect(report.files).toEqual(['app/field.tsx'])
  expect(report.unsupported).toMatchObject([{ file: 'app/z.tsx', line: 1 }])
  expect(await read('app/field.tsx')).toContain("import { Accordion as Legacy } from '@fictjs/radix-ui'")
})

it('validates design sources, updates the installed files and protects hand edits', async () => {
  await runInit({ ...options(), components: ['select'] })
  const icons = 'src/lib/component-icons.ts'
  const original = await read(icons)
  const job = { ...options(), migration: 'icons', from: 'lucide', to: 'phosphor' }
  await runMigrate({ ...job, dryRun: true })
  expect(await read(icons)).toEqual(original)
  await put(icons, '// edited\n' + original)
  await expect(runMigrate(job)).rejects.toThrow('Local changes')
  expect((await loadConfig(cwd)).design).toBeUndefined()
  await put(icons, original)
  await runMigrate(job)
  expect(await read(icons)).not.toBe(original)
  await expect(runMigrate(job)).rejects.toThrow('found phosphor')
  await main(['node', 'fictcn', 'migrate', 'base-color', '-f', 'neutral', '-t', 'mist', '-c', cwd, '-y'])
  await runMigrate({ ...options(), migration: 'rtl' })
  expect((await loadConfig(cwd)).design).toMatchObject({ iconLibrary: 'phosphor', baseColor: 'mist', rtl: true })
  expect(await read('src/components/ui/direction.tsx')).toContain("TextDirection = 'rtl'")
  expect((await runDiff({ cwd })).changed).toEqual([])
})
