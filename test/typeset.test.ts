import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { expect, it } from 'vitest'
import {
  createTypeset, defaultTypeset, designKeys, fonts, parseTypeset, shuffleTypeset,
  typesetOptions, typesetQuery, type TypesetKey,
} from '../packages/typeset/src'

it('round trips the picker values while rejecting untrusted CSS in links and presets', () => {
  expect(fonts).toHaveLength(23)
  expect(typesetOptions.item.map(item => item.value)).toEqual(['docs', 'chat', 'article', 'changelog', 'notes'])
  for (const key of Object.keys(typesetOptions) as TypesetKey[]) {
    for (const { value } of typesetOptions[key]) {
      const url = 'https://example.com/typeset?' + typesetQuery({ [key]: value }) + '#demo'
      const model = parseTypeset(url)
      expect(model).toEqual({ ...defaultTypeset, [key]: value })
      postcss.parse(createTypeset(model).css)
    }
  }
  expect(parseTypeset('?scale=200&body=bogus&__proto__=x')).toEqual(defaultTypeset)
  expect(() => createTypeset({ item: 'x { invalid }' as 'docs' })).toThrow('Unsupported typeset option item')
})

it('deduplicates font dependencies, respects locks and keeps the specimen when shuffling', () => {
  const model = parseTypeset('?body=inter&item=chat&leading=1.9&measure=90')
  const result = createTypeset(model)
  expect(result.dependencies).toEqual(['@fontsource-variable/inter', '@fontsource-variable/geist-mono'])
  expect(result.variables['--typeset-font-heading']).toEqual(result.variables['--typeset-font-body'])
  expect(result.css).toContain('max-inline-size: 42em;')
  expect(result.className).toBe('typeset typeset-chat')
  expect(shuffleTypeset(model, new Set(designKeys))).toEqual(model)
  const shuffled = shuffleTypeset(model, new Set(['leading', 'body']))
  expect(shuffled).toMatchObject({ item: 'chat', body: 'inter', leading: '1.9' })
  expect(shuffled.measure).not.toBe('90')
  expect(fonts.find(font => font.name === shuffled.mono)?.type).toBe('mono')
})

it('keeps existing blocks stable as content streams in and excludes opt-out subtrees', () => {
  const css = readFileSync(new URL('../packages/typeset/typeset.css', import.meta.url), 'utf8')
  const root = postcss.parse(css)
  let scoped = 0
  root.walkRules(rule => {
    expect(rule.selector).not.toMatch(/:(?:(?:nth-)?last-(?:child|of-type)|only-(?:child|of-type)|has\(|empty)/)
    if (rule.selector.startsWith('.typeset ')) {
      expect(rule.selector).toContain('.not-typeset *')
      expect(rule.selector).toContain('[data-not-typeset] *')
    }
    if (rule.selector.startsWith('&:where(')) scoped++
  })
  expect(scoped).toBeGreaterThan(50)
  root.walkDecls(decl => {
    expect(['margin', 'margin-bottom']).not.toContain(decl.prop)
    if (decl.prop === 'margin-block-end') expect(decl.value).toBe('0')
  })
  for (const variable of Object.keys(createTypeset().variables)) expect(css).toContain(variable + ':')
})
