import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { expect, it } from 'vitest'
import { initMarkdown, parseExportQuery, registryBase } from '../apps/v4/src/create-export'
import { registryItemSchema, renderRegistryCss } from '../packages/registry/src'
import { defaultPresets, encodePreset } from '../packages/styles/src/preset'
import { runAdd, runDiff, runInit } from '../src'

const parse = (query: string) => parseExportQuery(new URLSearchParams(query))

it('exports the public presets as portable Fict base items and runnable instructions', () => {
  for (const [key, preset] of Object.entries(defaultPresets)) {
    const code = encodePreset(preset)
    const design = parse('preset=' + key)
    const item = registryBase(design)
    expect(item).toEqual(registryBase(parse('base=fict&preset=' + code)))
    expect(registryItemSchema.parse(item)).toEqual(item)
    expect(item).toMatchObject({
      type: 'registry:base', name: 'fict-' + key, config: { style: key, rtl: false }, meta: { preset: code },
    })
    expect(renderRegistryCss(item)).not.toContain('fictcn-fictcn')
    expect(initMarkdown(design)).toContain('fictcn init --preset ' + code)
  }
  const options = parse('preset=sera&rtl=true&pointer=true&template=kit')
  expect(initMarkdown(options)).toContain('fictcn init --template kit --name my-app --preset b4xFeBLg4O --rtl --pointer')
  expect(encodePreset(parse('style=sera').preset)).toBe('b4xFeBLg4O')
  expect(parse('preset=sera&chartColor=blue&fontHeading=lora').preset)
    .toMatchObject({ chartColor: 'blue', fontHeading: 'lora' })
})

it.each(['', 'preset=bad-', 'preset=constructor', 'preset=sera&only=__proto__', 'style=vega&font=bad',
  'preset=sera&pointer=maybe', 'preset=sera&rtl=0', 'preset=mira&preset=lyra', 'preset=vega&template=unknown'])(
  'rejects invalid design query %s', query => expect(() => parse(query)).toThrow(),
)

it.each(['', 'theme', 'fonts', 'theme,font'])('installs the requested design parts (%s) from a local file', async only => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-design-'))
  const file = (name: string) => path.join(cwd, name)
  const read = (name: string) => readFile(file(name), 'utf8')
  try {
    const input = parse('preset=sera&pointer=true&rtl=true' + (only ? '&only=' + only : ''))
    const item = registryBase(input)
    await writeFile(file('package.json'), '{"name":"specimen","private":true}')
    await runInit({ cwd, skipInstall: true, silent: true })
    const before = await read('fictcn.json')
    await writeFile(file('design.json'), JSON.stringify(item))
    const result = await runAdd({ cwd, components: ['./design.json'], skipInstall: true, silent: true })
    expect(result.added).toContain(item.name)
    expect(await read('src/styles/globals.css')).toContain(item.name + '.css')
    const css = await read('src/styles/themes/registry/' + item.name + '.css')
    if (only !== 'theme') {
      expect(item.registryDependencies).toEqual(['font-noto-sans', 'font-heading-playfair-display'])
      expect(css).toContain("--font-heading: 'Playfair Display Variable'")
      expect(await read('src/styles/themes/registry/font-noto-sans.css')).toContain('@fontsource-variable/noto-sans')
    } else {
      expect(item.registryDependencies).toEqual([])
      expect(css).not.toContain('--font-heading')
    }
    if (only !== 'fonts') expect(css).toContain('--fictcn-background: oklch(')
    else expect(css).not.toContain('background')
    if (only) {
      expect(input.only).not.toContain('fonts')
      expect(initMarkdown(input)).toContain('--only ' + input.only!.join(','))
      expect(css).not.toMatch(/direction: rtl|cursor: pointer/)
    } else {
      expect(css).toContain('cursor: pointer')
      expect(css).toContain('direction: rtl')
    }
    expect(JSON.parse(await read('fictcn.json'))).toMatchObject(JSON.parse(before))
    expect((await runDiff({ cwd })).changed).toEqual([])
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
