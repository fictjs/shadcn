import { describe, expect, it } from 'vitest'

import { THEMES } from '../apps/v4/registry/themes'
import {
  configureDesign, designCss, designFonts, designSheet, designVariables, validateDesign,
} from '../packages/styles/src/design'
import { defaultPresets, presetValues } from '../packages/styles/src/preset'

const theme = (name: string) => THEMES.find(item => item.name === name)!

describe('component design settings', () => {
  it('uses explicit settings ahead of the preset and keeps unrelated preferences', () => {
    expect(configureDesign({ style: 'tailwind-css-vars' }, {})).toEqual({ style: 'tailwind-css-vars' })
    expect(configureDesign({ style: 'lyra', design: { rtl: true, pointer: true } }, {
      preset: 'sera', style: 'rhea', theme: 'emerald', pointer: false,
    })).toMatchObject({
      style: 'rhea', design: { font: 'noto-sans', theme: 'emerald', rtl: true, pointer: false },
    })
    expect(() => configureDesign({ style: 'nova' }, { preset: 'bogus' })).toThrow()
    for (const value of [null, [], { accented: true }, { style: 'nova' }, { rtl: 'yes' }, { font: '; }' }]) {
      expect(() => validateDesign(value)).toThrow()
    }
    for (const name of Object.keys(defaultPresets)) {
      const { design } = configureDesign({ style: 'nova' }, { preset: name })
      expect(designCss(design!, THEMES)).not.toMatch(/undefined|NaN/)
    }
  })

  it('merges all light and dark palettes, keeping chart and base tokens independent', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const accent of presetValues.theme) {
        const vars = designVariables({ baseColor: 'mist', theme: accent, chartColor: 'lime' }, THEMES, mode)
        const palette = theme(accent === 'gray' ? 'neutral' : accent)
        expect(vars['--primary']).toBe(palette.fallback[mode].primary)
        expect(vars['--fictcn-primary']).toBe(palette.cssVars[mode].primary)
        expect(vars['--fictcn-background']).toBe(palette.cssVars[mode].background ?? theme('mist').cssVars[mode].background)
        for (let i = 1; i <= 5; i++) expect(vars['--chart-' + i]).toBe(theme('lime').cssVars[mode]['chart-' + i])
      }
    }
    expect(designVariables({ radius: 'none' }, THEMES, 'light')).toEqual({ '--radius': '0' })
    expect(designVariables({ radius: 'default' }, THEMES, 'light')).toEqual({})
  })

  it('exposes the same ordered declarations for registry exports and local preset CSS', () => {
    const design = { font: 'inter', menuColor: 'inverted-translucent', baseColor: 'stone', pointer: true } as const
    const { light, dark, rules } = designSheet(design, THEMES)
    expect(light['--font-heading']).toBe(light['--font-sans'])
    expect(dark['--fictcn-background']).toBe(theme('stone').cssVars.dark.background)
    const css = designCss(design, THEMES)
    let index = -1
    for (const [selector, declarations] of rules) {
      index = css.indexOf(selector + ' {', index + 1)
      expect(index).toBeGreaterThan(-1)
      const body = css.slice(index, css.indexOf('}', index))
      for (const [name, value] of Object.entries(declarations)) expect(body).toContain(name + ': ' + value + ';')
    }
  })

  it('keeps heading fallback, menus, direction and pointer options opt-in', () => {
    expect(designCss({}, THEMES)).toBe('')
    expect(designFonts({ font: 'inter', fontHeading: 'inter' })).toHaveLength(1)
    expect(designFonts({ font: 'inter', fontHeading: 'inherit' })).toHaveLength(1)
    const css = designCss({
      baseColor: 'zinc', menuAccent: 'bold', menuColor: 'inverted-translucent', font: 'geist-mono',
      fontHeading: 'instrument-serif', radius: 'large', pointer: true, rtl: true,
    }, THEMES)
    expect(css).toContain('--font-sans: \'Geist Mono Variable\'')
    expect(css).toContain('--font-heading: \'Instrument Serif\'')
    expect(css).toContain('direction: rtl')
    expect(css).toContain('cursor: pointer')
    expect(css).toContain('--radius: 0.875rem')
    expect(css).toContain('--accent: var(--primary)')
    expect(css).toContain('backdrop-filter:')
    const menu = css.slice(css.indexOf(':where([data-slot=select-content]'))
    expect(menu).toContain('--fictcn-popover: ' + theme('zinc').cssVars.dark.popover)
    expect(menu).not.toContain('--fictcn-popover: ' + theme('zinc').cssVars.light.popover + ';')
  })
})
