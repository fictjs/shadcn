import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postcss from 'postcss'
import { expect, it } from 'vitest'
import { buildRegistry, renderRegistryCss } from '../packages/registry/src'
import { runAdd, runDiff, runRemove, runUpdate, runView } from '../src'
import { resolveRegistryItems } from '../src/registry-api'
import palettes from '../src/registry/builtin/palettes.json'

it('preserves paired fallback channels and exact Fict colors in either key order', () => {
  for (const values of [
    { '--primary': '0 0% 20%', '--fictcn-primary': 'oklch(0.3 0 0)' },
    { 'fictcn-primary': 'oklch(0.3 0 0)', 'primary': '0 0% 20%' },
  ]) {
    const css = renderRegistryCss({ cssVars: { light: values } })
    expect(css).toContain('--color-primary: var(--fictcn-primary);')
    expect(css).toContain('--primary: 0 0% 20%;')
    expect(css).toContain('--fictcn-primary: oklch(0.3 0 0);')
    expect(css).not.toContain('--fictcn-fictcn-')
  }
})

it('renders nested CSS, plugins and variables in Tailwind 4 order', () => {
  const text = renderRegistryCss({
    cssVars: {
      theme: { 'font-heading': 'Inter, sans-serif' },
      light: { 'brand': '20 14.3% 4.1%', 'radius': '0.5rem' },
      dark: { 'brand': 'oklch(0.45 0.1 17)' },
    },
    css: {
      '@plugin @tailwindcss/typography': {},
      '@layer components': { '.badge': { '@apply flex': {}, 'font-size': '1rem', '&:hover': { color: 'red' } } },
      '@keyframes appear': { from: { opacity: '0' }, to: { opacity: '1' } },
      '@utility text-magic': { color: 'var(--brand)' },
      '@import "./site.css"': {},
    },
  })
  const root = postcss.parse(text)
  expect(root.first).toMatchObject({ name: 'import' })
  expect(text).toContain('@plugin "@tailwindcss/typography";')
  expect(text).toContain('@apply flex;')
  expect(text).toContain('--radius-sm: calc(var(--radius) * 0.6);')
  expect(text).toContain('--font-heading: Inter, sans-serif;')
  expect(text).toContain('--color-brand: var(--fictcn-brand);')
  expect(text).toContain('--fictcn-brand: hsl(var(--brand));')
  expect(text).toContain('--brand: oklch(0.45 0.1 17);')
  expect(() => renderRegistryCss({ cssVars: { light: { 'bad;': 'value' } } })).toThrow('Invalid')
})

it('installs, updates and removes both standalone and attached styles without disturbing globals', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-css-'))
  const put = (file: string, data: object) => writeFile(path.join(cwd, file), JSON.stringify(data))
  const read = (file: string) => readFile(path.join(cwd, file), 'utf8')
  try {
    const theme = { name: 'midnight', type: 'registry:theme', cssVars: palettes['theme-midnight'] }
    const status = { name: 'status', type: 'registry:ui', css: { '.online': { color: 'green' } },
      files: [{ path: 'status.tsx', type: 'registry:ui', content: 'export const Status = 1' }] }
    await put('registry.json', { name: 'team', homepage: 'https://example.org', items: [theme, status] })
    await buildRegistry({ cwd })
    const registry = pathToFileURL(path.join(cwd, 'public/r')).href
    await put('package.json', {})
    await put('fictcn.json', { css: 'app.css', registry, registries: { '@team': registry + '/{name}.json' } })
    await writeFile(path.join(cwd, 'app.css'), '/* custom */\n')
    const components = ['midnight', '@team/status']
    const view = await runView({ cwd, items: components })
    expect(view[0].files[0].content).toContain('--chart-1: hsl(359 2% 90%);')
    expect(view[0].files[0].content).toContain('.dark {')
    const options = { cwd, components, skipInstall: true }
    await runAdd(options)
    const file = 'themes/registry/@team/status.css'
    expect(await read('app.css')).toContain('@import "./' + file + '";')
    expect(await read(file)).toContain('color: green;')
    expect((await runDiff({ cwd })).changed).toEqual([])
    status.css['.online'].color = 'teal'
    await put('public/r/status.json', status)
    expect((await runDiff({ cwd })).changed).toEqual(['@team/status'])
    await runUpdate(options)
    expect(await read(file)).toContain('color: teal;')
    await runRemove({ cwd, entries: components })
    expect(await read('app.css')).toBe('/* custom */\n')
    await expect(read(file)).rejects.toMatchObject({ code: 'ENOENT' })
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

it('resolves structured style metadata in dependency order without re-emitting rendered sheets', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-style-metadata-'))
  const put = (file: string, data: object) => writeFile(path.join(cwd, file), JSON.stringify(data))
  try {
    const shared = {
      name: 'shared', type: 'registry:style',
      cssVars: { light: { accent: '#123', border: '#456' } },
      css: { '.tag': { color: 'red', display: ['inline'] } },
      tailwind: { config: { theme: { extend: { colors: { brand: '#123' } } }, plugins: ['one'] } },
    }
    const site = {
      name: 'site', type: 'registry:item', registryDependencies: ['shared'],
      cssVars: { light: { accent: '#abc' }, dark: { accent: '#fff' } },
      css: { '.tag': { background: 'white', display: ['inline-flex'] } },
      tailwind: { config: { theme: { extend: { spacing: { 9: '2.25rem' } } }, plugins: ['two'] } },
    }
    const url = pathToFileURL(path.join(cwd, 'registry.json')).href
    await put('package.json', {})
    await put('fictcn.json', { registry: url })
    await put('registry.json', [shared, site])
    const manifests = await runView({ cwd, items: ['site'], dependencies: true })
    expect(manifests).toMatchObject([shared, site])
    await put('roundtrip.json', manifests)
    const tree = await resolveRegistryItems(['site'], {
      cwd, config: { registry: pathToFileURL(path.join(cwd, 'roundtrip.json')).href },
    })
    expect(tree).toMatchObject({
      cssVars: { light: { accent: '#abc', border: '#456' }, dark: { accent: '#fff' } },
      css: { '.tag': { color: 'red', background: 'white', display: ['inline', 'inline-flex'] } },
      tailwind: { config: {
        theme: { extend: { colors: { brand: '#123' }, spacing: { 9: '2.25rem' } } }, plugins: ['one', 'two'],
      } },
    })
    expect(tree.files).toHaveLength(2)
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
