import { readFileSync } from 'node:fs'
import { URL } from 'node:url'

import { describe, expect, it } from 'vitest'

import { docAliases } from '../apps/v4/src/doc-aliases'
import { pages } from '../apps/v4/content/docs/components/fict/meta.json'
import previews from '../apps/v4/content/docs/components/fict/preview-catalog.json'
import { guideTopics, publicIndex } from './fixtures/react-registry.json'

const byGuide = new Map(Object.entries(previews))

function checkGuide(slug: string) {
  expect(pages, slug).toContain(slug)
  const examples = byGuide.get(slug)
  expect(examples?.length, slug).toBeGreaterThan(0)
  const guide = new URL(`../apps/v4/content/docs/components/fict/${slug}.mdx`, import.meta.url)
  const source = readFileSync(guide, 'utf8')
  expect(examples?.some(name => source.includes(`<ComponentPreview name="${name}"`)), slug).toBe(true)
}

describe('React documentation coverage', () => {
  it('provides a guide for every entry of the public index', () => {
    for (const name of Object.keys(publicIndex)) checkGuide(name)
  })

  it.each(Object.entries(guideTopics))('covers every %s topic across bases', (section, topics) => {
    const targets = new Set<string>()
    const directory = section === 'react' ? 'fict' : section === 'ai-elements' ? 'ai-elements/fict' : section
    for (const topic of topics) {
      const alias = `/docs/${directory}/${topic}`
      const target = section === 'components' ? '/docs/components/fict/' + topic : docAliases.get(alias)
      const slug = target?.match(/^\/docs\/components\/fict\/([\w-]+)$/)?.[1]
      if (!slug) throw new Error('Missing guide for ' + alias)
      expect(targets.has(slug), alias).toBe(false)
      targets.add(slug)
      checkGuide(slug)
    }
  })
})
