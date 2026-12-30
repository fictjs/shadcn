import { THEMES } from '../../apps/v4/registry/themes'
import { designCss, designFonts, radiusScale, type Design } from '../../packages/styles/src/design'

type Section = 'fonts' | 'design'

function sectionText(section: Section, design: Design, darkVariant: boolean) {
  if (section === 'fonts') {
    return designFonts(design).map(font => `@import "${font.dependency}";`).join('\n')
  }

  const css = designCss(design, THEMES)
  const rules: string[] = []
  if (design.radius || design.baseColor || css.includes('--radius:')) {
    for (const [key, factor] of Object.entries(radiusScale)) {
      const value = factor === 1 ? 'var(--radius)' : `calc(var(--radius) * ${factor})`
      rules.push(`  --radius-${key}: ${value};`)
    }
  }
  if (design.fontHeading || design.font) rules.push('  --font-heading: var(--font-heading);')
  return [
    darkVariant && css.includes('.dark {') && '@custom-variant dark (&:where(.dark, .dark *));',
    rules.length && `@theme inline {\n${rules.join('\n')}\n}`,
    css,
  ].filter(Boolean).join('\n\n')
}

/** Update only the two sections owned by the preset, leaving project rules and their order intact. */
export function rewriteDesignCss(
  source: string,
  previous: Design | undefined,
  next: Design | undefined,
  options: { force?: boolean; allowMissing?: boolean } = {},
) {
  if (!previous && !next) return source
  const eol = source.includes('\r\n') ? '\r\n' : '\n'
  let result = source
  for (const section of ['fonts', 'design'] as const) {
    const start = `/* @fictcn ${section}:start */`
    const end = `/* @fictcn ${section}:end */`
    const first = result.indexOf(start)
    const last = result.indexOf(end)
    const found = first !== -1
    if (found !== (last !== -1) || first > last || first !== result.lastIndexOf(start) || last !== result.lastIndexOf(end)) {
      throw new Error(`Malformed or duplicate @fictcn ${section} markers. Repair the stylesheet before applying a preset.`)
    }
    const stop = last + end.length
    const outside = found ? result.slice(0, first) + result.slice(stop) : result
    const darkVariant = !/@custom-variant\s+dark\b/.test(outside)
    const format = (design?: Design) => {
      const text = design && sectionText(section, design, darkVariant)
      return text ? [start, text, end].join('\n') : ''
    }
    const before = format(previous)
    const after = format(next)
    const actual = found ? result.slice(first, stop).replace(/\r\n/g, '\n') : ''
    if (actual === after) continue
    if (!options.force && actual !== before && (found || !options.allowMissing)) {
      throw new Error(`Local changes in @fictcn ${section}. Use --force to replace the managed section.`)
    }
    const block = after.replace(/\n/g, eol)
    if (found) {
      result = result.slice(0, first) + block + result.slice(stop)
    } else if (section === 'fonts') {
      // @charset must stay first, and font imports must precede all ordinary rules.
      const prefix = result.match(/^\uFEFF?(?:@charset\s+["'][^"']+["'];[ \t]*(?:\r?\n)?)?/i)?.[0] ?? ''
      result = prefix + block + eol + result.slice(prefix.length)
    } else {
      result += (result && !result.endsWith('\n') ? eol : '') + (result ? eol : '') + block + eol
    }
  }
  return result
}
