import { readdir } from 'node:fs/promises'
import { expect, it } from 'vitest'
import pages from '../apps/v4/content/docs/components/fict/meta.json'
import { listBuiltinComponentNames, listBuiltinExampleNames, runDocs } from '../src'

it('links every public component, hook and example to a real guide and manifest', async () => {
  const results = runDocs([...new Set([...pages.pages, ...listBuiltinComponentNames(), ...listBuiltinExampleNames()])])
  const files = new Set(await readdir('apps/v4/public/r/fict'))
  for (const { links, component } of results) {
    const guide = links.docs.split('/').at(-1)!
    expect(pages.pages, component).toContain(guide)
    if (listBuiltinComponentNames().includes(component)) expect(guide).toBe(component)
    expect(files.has(links.source.split('/').at(-1)!), component).toBe(true)
  }
  expect(runDocs(['select-example'])[0].links.docs).toMatch(/\/fict\/select$/)
  expect(() => runDocs(['does-not-exist'])).toThrow('Unknown Fict guide')
})
