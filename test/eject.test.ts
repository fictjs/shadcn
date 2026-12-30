import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { runEject } from '../src'
import { main } from '../src/cli/main'
import * as project from '../src/core/project'

let cwd: string
const read = () => readFile(path.join(cwd, 'site.css'), 'utf8')
const put = (file: string, data: string | object) =>
  writeFile(path.join(cwd, file), typeof data === 'string' ? data : JSON.stringify(data))
const directive = '@import "@fictjs/shadcn/tailwind.css";'
const initial = '\uFEFF/* ' + directive + ' */\r\n' + directive + '\r\n@import "tailwindcss";\r\nbody { margin: 0; }\r\n'
beforeEach(async () => {
  cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-eject-'))
  await put('package.json', { devDependencies: { '@fictjs/shadcn': '0.6.0' } })
  await put('fictcn.json', { css: 'site.css' })
  await put('site.css', initial)
})
afterEach(async () => {
  vi.restoreAllMocks()
  await rm(cwd, { recursive: true, force: true })
})

it('inlines the installed copy after other imports, preserves comments and only uninstalls on confirmation', async () => {
  const remove = vi.spyOn(project, 'removeCliDependency').mockResolvedValue()
  const dep = 'node_modules/@fictjs/shadcn'
  await mkdir(path.join(cwd, dep), { recursive: true })
  await put(dep + '/package.json', { name: '@fictjs/shadcn', exports: { './tailwind.css': './custom.css' } })
  await put(dep + '/custom.css', '.installed { content: "$&"; }\n.new {}\n')
  await put('pnpm-lock.yaml', '')
  const args = ['node', 'fictcn', 'eject', '-s', '-c', cwd]
  await main([...args, '--dry-run'])
  expect(await read()).toBe(initial)
  expect(remove).not.toHaveBeenCalled()
  await main([...args, '-y'])
  expect(remove).toHaveBeenCalledWith('pnpm', cwd, true)
  const css = await read()
  expect(css).toContain('/* ' + directive + ' */')
  expect(css.indexOf('.installed')).toBeGreaterThan(css.indexOf('@import "tailwindcss";'))
  expect(css).toContain('.installed { content: "$&"; }\r\n.new {}\r\nbody { margin: 0; }')
  await expect(runEject({ cwd, yes: true })).rejects.toThrow('No standalone')
})

it('can keep the CLI and restores CSS on removal failure', async () => {
  const remove = vi.spyOn(project, 'removeCliDependency').mockRejectedValue(new Error('failed'))
  await expect(runEject({ cwd, yes: true })).rejects.toThrow('failed')
  expect(await read()).toBe(initial)
  await runEject({ cwd, yes: true, keepDependency: true })
  expect(await read()).toContain('@keyframes accordion-down')
  expect(remove).toHaveBeenCalledOnce()
})

it('rejects conditional or duplicate imports before mutation', async () => {
  for (const css of [directive + '\n' + directive, directive.slice(0, -1) + ' layer(base);']) {
    await put('site.css', css)
    await expect(runEject({ cwd, dryRun: true })).rejects.toThrow()
    expect(await read()).toBe(css)
  }
})
