import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import postcss from 'postcss'
import { expect, it } from 'vitest'
import { registryItemSchema, renderRegistryFont, validateRegistry } from '../packages/registry/src'
import { runAdd, runDiff, runList, runRemove, runUpdate, runView, searchRegistry } from '../src'

it('offers all body and heading fonts as independently installable portable items', async () => {
  const registry = pathToFileURL(path.resolve('apps/v4/public/r/fict')).href
  const items = JSON.parse(runList({ type: 'fonts', json: true })).map((item: { name: string }) => item.name)
  expect(items).toHaveLength(52)
  expect((await searchRegistry('', { registry, type: 'registry:font' })).pagination.total).toBe(items.length)
  const manifests = await runView({ items })
  expect(await runView({ items, registry })).toEqual(manifests)
  for (const item of manifests) {
    registryItemSchema.parse(item)
    expect(item.files).toHaveLength(1)
    const body = item.files[0].content
    expect(postcss.parse(body).first).toMatchObject({ name: 'import' })
    expect(body).toContain('"' + item.dependencies[0] + '"')
    expect(body).toContain(item.font?.variable + ': ' + item.font?.family)
  }
})

it('installs, updates and removes fonts supplied as metadata without source files', async () => {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-font-'))
  const put = (name: string, data: object) => writeFile(path.join(cwd, name), JSON.stringify(data))
  const read = (name: string) => readFile(path.join(cwd, name), 'utf8')
  try {
    const { font } = (await runView({ items: ['font-inter'] }))[0]
    const item = { name: 'my-body', type: 'registry:font', font: { ...font, selector: '.article' } }
    await put('package.json', {})
    await put('fictcn.json', { css: 'app.css', registry: pathToFileURL(path.join(cwd, 'index.json')).href })
    await put('index.json', [item])
    await writeFile(path.join(cwd, 'app.css'), '/* custom */\n')
    const components = ['my-body']
    const options = { cwd, components, skipInstall: true }
    const css = 'themes/registry/my-body.css'
    await runAdd(options)
    expect(await read('app.css')).toContain(css)
    expect(await read(css)).toContain('.article {')
    expect((await runDiff({ cwd })).changed).toEqual([])
    item.font.selector = '.article-body'
    await put('index.json', [item])
    expect((await runDiff({ cwd })).changed).toEqual(components)
    await runUpdate(options)
    expect(await read(css)).toContain('.article-body {')
    await runRemove({ cwd, entries: components })
    expect(await read('app.css')).toEqual('/* custom */\n')
    item.font.dependency = '--config'
    await put('registry.json', { name: 'test', homepage: 'https://example.com', items: [item] })
    expect((await validateRegistry({ cwd })).valid).toBe(false)
    await put('index.json', [item])
    await expect(runAdd(options)).rejects.toThrow('font dependency')
    expect(() => renderRegistryFont('body', { ...font, selector: 'a { }' })).toThrow('selector')
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
