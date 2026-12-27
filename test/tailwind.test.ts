import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import tailwindcss from '@tailwindcss/postcss'
import postcss from 'postcss'
import { expect, it } from 'vitest'

import { runAdd } from '../src/commands/add'
import { runInit } from '../src/commands/init'
import { runThemeApply } from '../src/commands/theme'

it('compiles the generated Tailwind 4 entry, theme and component utilities', async () => {
  // Put the fixture under the repo so @import and @config resolve the installed packages.
  const cwd = await mkdtemp(path.join(process.cwd(), '.fictcn-css-'))
  try {
    await writeFile(path.join(cwd, 'package.json'), '{"name":"css-test","type":"module"}')
    await runInit({ cwd, skipInstall: true })
    await runAdd({ cwd, components: ['button'], skipInstall: true })
    await runThemeApply({ cwd, themes: ['theme-slate'] })
    const from = path.join(cwd, 'src/styles/globals.css')
    const input = await readFile(from, 'utf8')
    const { css } = await postcss([tailwindcss({ base: cwd })]).process(input, { from })

    expect(css).toContain('.theme-slate')
    expect(css).toContain('.bg-primary')
    expect(css).toContain('.text-primary-foreground')
    expect(css).toContain('.h-9')
    expect(css).toContain('.rounded-md')
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
