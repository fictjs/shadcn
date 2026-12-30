import { cn } from 'cn'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { describe, expect, it } from 'vitest'
import rules from '../packages/styles/src/classes.json'
import { getStyleMap, isStyle, resolveStyleClasses, styles } from '../packages/styles/src'

describe('shadcn component styles', () => {
  it('resolves the eight sets of Tailwind utilities independently of color palettes', () => {
    expect(styles.map(style => style.name)).toEqual(['vega', 'nova', 'maia', 'lyra', 'mira', 'luma', 'sera', 'rhea'])
    expect(Object.keys(rules)).toEqual(styles.map(style => style.name))
    const parts = new Set<string>()
    for (const { name } of styles) {
      expect(isStyle(name)).toBe(true)
      const map = getStyleMap(name)
      expect(Object.keys(map).length).toBeGreaterThan(430)
      for (const [key, value] of Object.entries(map)) {
        expect(key).toMatch(/^cn-[\w-]+$/)
        expect(value).not.toMatch(/@apply|[;{}]/)
        parts.add(key)
      }
    }
    expect(parts.size).toBe(449)
    expect(isStyle('toString')).toBe(false)
    expect(isStyle(null)).toBe(false)
  })

  it('keeps layout classes, selectors and custom markers intact', () => {
    const classes = 'inline-flex cn-button-size-default cn-custom [&_.cn-button]:hidden'
    expect(resolveStyleClasses(classes, 'mira')).toMatch(/^inline-flex h-7 .+ cn-custom \[&_\.cn-button\]:hidden$/)
    expect(resolveStyleClasses(classes, 'sera')).toMatch(/^inline-flex h-10 /)
    const content = getStyleMap('vega')['cn-card-content']
    expect(content).toContain('[&:has(>_[data-slot=questionnaire-choices])]:flex')
    expect(content?.split(' ')).not.toContain('flex')
  })
})

it('keeps the existing class merge results across every reference style and part', () => {
  const mismatches: string[] = []
  for (const [style, map] of Object.entries(rules)) {
    for (const [name, classes] of Object.entries(map)) {
      if (cn(classes) !== twMerge(classes)) mismatches.push(style + '/' + name)
      for (const override of ['px-6', 'mx-3', 'size-5', 'p-4', 'bg-background', 'gap-3', 'rounded-md']) {
        const inputs = [classes, { hidden: false }, [override, undefined, { 'text-sm': true }]]
        if (cn(inputs) !== twMerge(clsx(inputs))) mismatches.push(style + '/' + name + '/' + override)
      }
    }
  }
  expect(mismatches).toEqual([])
})
