import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import tailwindcss from '@tailwindcss/postcss'
import postcss from 'postcss'
import { expect, it } from 'vitest'

import { runAdd } from '../src/commands/add'
import { runDoctor } from '../src/commands/doctor'
import { runInit } from '../src/commands/init'
import { runMigrate } from '../src/commands/migrate'
import { runThemeApply } from '../src/commands/theme'

it('compiles the generated Tailwind 4 entry, theme and component utilities', async () => {
  // Put the fixture under the repo so @import and @config resolve the installed packages.
  const cwd = await mkdtemp(path.join(process.cwd(), '.fictcn-css-'))
  try {
    await writeFile(path.join(cwd, 'package.json'), '{"name":"css-test","type":"module"}')
    await runInit({ cwd, skipInstall: true })
    await runAdd({ cwd, components: ['button'], skipInstall: true })
    await runThemeApply({ cwd, themes: ['theme-slate', 'theme-v4-mist', 'theme-v4-amber'] })
    const from = path.join(cwd, 'src/styles/globals.css')
    const input = await readFile(from, 'utf8')
    await writeFile(path.join(cwd, 'src/colors.tsx'), '<div class="bg-sidebar text-sidebar-primary border-sidebar-border bg-chart-3 shimmer shimmer-duration-700 shimmer-spread-6 scroll-fade scroll-fade-x scroll-fade-8 data-open:underline no-scrollbar" />')
    await writeFile(path.join(cwd, 'src/rtl.tsx'), '<div class="origin-top-left inset-r-5 data-[side=inline-end]:slide-in-from-left-2 ml-2" />')
    await runMigrate({ cwd, migration: 'rtl', path: 'src/rtl.tsx', yes: true, skipInstall: true })
    const { css } = await postcss([tailwindcss({ base: cwd })]).process(input, { from })
    expect(css).toContain('.ms-2')
    expect(css).toContain('.end-5')
    expect(css).toContain('origin-top-right')
    expect(css).toContain('slide-in-from-right-2')

    expect(css).toContain('.theme-slate')
    expect(css).toContain('.theme-v4-mist')
    expect(css).toContain('.theme-v4-amber')
    expect(css).toContain('--fictcn-primary: oklch(0.555 0.163 48.998)')
    expect(css).toContain('var(--fictcn-primary, hsl(var(--primary)))')
    expect(css).toContain('.bg-primary')
    expect(css).toContain('.text-primary-foreground')
    expect(css).toContain('.bg-sidebar')
    expect(css).toContain('.text-sidebar-primary')
    expect(css).toContain('.border-sidebar-border')
    expect(css).toContain('.bg-chart-3')
    expect(css).toContain('--chart-1: #2563eb')
    expect(css).toContain('--chart-1: #60a5fa')
    expect(css).toContain('.shimmer')
    expect(css).toContain('prefers-reduced-motion')
    expect(css).toContain('.shimmer-duration-700')
    expect(css).toContain('.scroll-fade-x')
    expect(css).toContain('.scroll-fade-8')
    expect(css).toContain('data-open')
    expect(css).toContain('.no-scrollbar')
    expect(css).toContain('.h-9')
    expect(css).toContain('.rounded-md')
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

it('upgrades untouched 0.4.2 CSS for Tailwind 4 and preserves theme imports and local edits', async () => {
  const cwd = await mkdtemp(path.join(process.cwd(), '.fictcn-css-'))
  const manifest = path.join(cwd, 'package.json')
  const file = path.join(cwd, 'src/styles/globals.css')
  const init = () => runInit({ cwd, skipInstall: true })
  const legacy = await readFile(new URL('./fixtures/globals-0.4.2.css', import.meta.url), 'utf8')
  try {
    await writeFile(manifest, JSON.stringify({ name: 'upgrade', devDependencies: { tailwindcss: '^3.4.0' } }))
    await init()
    const expected = await readFile(file, 'utf8')
    await writeFile(file, legacy)
    await init()
    expect(await readFile(file, 'utf8')).toBe(legacy)

    await writeFile(manifest, JSON.stringify({ name: 'upgrade', devDependencies: { tailwindcss: '^4.3.5' } }))
    const edited = legacy.replace('--background: 0 0% 100%', '--background: 0 0% 80%')
    await writeFile(file, edited)
    await init()
    expect(await readFile(file, 'utf8')).toBe(edited)
    expect((await runDoctor(cwd)).issues.some(issue => issue.code === 'legacy-tailwind-css')).toBe(true)

    const customImport = '@import "tailwindcss";\n' + legacy
    await writeFile(file, customImport)
    await init()
    expect(await readFile(file, 'utf8')).toBe(customImport)

    await writeFile(file, legacy)
    await runThemeApply({ cwd, themes: ['theme-slate'] })
    await init()
    const upgraded = await readFile(file, 'utf8')
    expect((await runDoctor(cwd)).issues.some(issue => issue.code === 'legacy-tailwind-css')).toBe(false)
    expect(upgraded).toBe('@import "./themes/theme-slate.css";\n' + expected)
    await init()
    expect(await readFile(file, 'utf8')).toBe(upgraded)
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

it('adds chart and sidebar colors only to untouched 0.6 CSS, keeping imports and CRLF', async () => {
  const cwd = await mkdtemp(path.join(process.cwd(), '.fictcn-css-'))
  const file = path.join(cwd, 'src/styles/globals.css')
  const legacy = await readFile(new URL('./fixtures/globals-0.6.0.css', import.meta.url), 'utf8')
  const prefix = '@import "./themes/theme-custom.css";\n'
  const init = () => runInit({ cwd, skipInstall: true })
  try {
    await writeFile(path.join(cwd, 'package.json'), '{"name":"upgrade"}')
    await init()
    const generated = await readFile(file, 'utf8')
    const edited = legacy.replace('--radius: 0.5rem', '--radius: 1rem')
    await writeFile(file, edited)
    await init()
    expect(await readFile(file, 'utf8')).toBe(edited)
    await writeFile(file, (prefix + legacy).replaceAll('\n', '\r\n'))
    await init()
    await init()
    expect(await readFile(file, 'utf8')).toBe((prefix + generated).replaceAll('\n', '\r\n'))
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
