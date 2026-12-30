import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { presetValues } from '../packages/styles/src/preset'
import schema from '../schemas/fictcn.schema.json'
import { DEFAULT_CONFIG, renderComponentFiles } from '../src'
import { main } from '../src/cli/main'
import { runInit } from '../src/commands/init'
import { loadConfig } from '../src/core/config'
import { rewriteDesignCss } from '../src/core/design-css'

const roots: string[] = []
async function project() {
  const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-design-'))
  roots.push(cwd)
  await writeFile(path.join(cwd, 'package.json'), '{"name":"fixture"}')
  return cwd
}
afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })))
})

describe('preset installation', () => {
  it('keeps configuration validation aligned with the versioned enums', async () => {
    const { style, ...choices } = presetValues
    expect(schema.properties.style.enum.slice(1).sort()).toEqual([...style].sort())
    const fields = schema.properties.design.properties
    expect(Object.keys(fields).sort()).toEqual([...Object.keys(choices), 'pointer', 'rtl'].sort())
    for (const [key, values] of Object.entries(choices)) {
      expect(fields[key as keyof typeof choices].enum).toEqual(values)
    }
    const cwd = await project()
    for (const design of [{ bad: 'x' }, { chartColor: 'url(1)' }, { fontHeading: 'inherit;' }, { rtl: 1 }]) {
      await writeFile(path.join(cwd, 'fictcn.json'), JSON.stringify({ design }))
      await expect(loadConfig(cwd)).rejects.toThrow(/design/)
    }
  })

  it('accepts portable preset codes, overrides, and negative boolean flags from the CLI', async () => {
    const cwd = await project()
    const init = ['node', 'fictcn', '-c', cwd, 'init', '--skip-install', '--preset', 'b8P7qfNSCR',
      '--base-color', 'zinc', '--chart-color', 'green', '--pointer', '--no-rtl']
    await main([...init, '--dry-run'])
    await expect(readFile(path.join(cwd, 'fictcn.json'))).rejects.toMatchObject({ code: 'ENOENT' })
    await main(init)
    const config = await loadConfig(cwd)
    expect(config).toMatchObject({ style: 'rhea', design: {
      chartColor: 'green', baseColor: 'zinc', fontHeading: 'instrument-serif', pointer: true, rtl: false,
    } })
    const css = await readFile(path.join(cwd, config.css), 'utf8')
    expect(css.indexOf('@import "@fontsource-variable/geist-mono";')).toBeGreaterThan(-1)
    expect(css.indexOf('@import "@fontsource/instrument-serif";')).toBeLessThan(css.indexOf('@import "tailwindcss"'))
    expect(css).toContain('--radius-xl: calc(var(--radius) * 1.4)')
    expect(css).toContain('@custom-variant dark')
    expect(css).toContain('--fictcn-primary:')
    expect(css).not.toContain('direction: rtl')
    await main(init)
    await expect(readFile(path.join(cwd, config.css), 'utf8')).resolves.toBe(css)
    await expect(runInit({ cwd, preset: 'maia', skipInstall: true })).rejects.toThrow(/fictcn apply/)
  })

  it('sets the default provider direction without replacing explicit nested directions', () => {
    for (const rtl of [true, false]) {
      const [file] = renderComponentFiles('direction', { ...DEFAULT_CONFIG, design: { rtl } })
      expect(file.content).toContain(`const defaultDirection: TextDirection = '${rtl ? 'rtl' : 'ltr'}'`)
      expect(file.content).toContain('dir ?? inherited ?? defaultDirection')
    }
  })

  it('retains custom rules, charset, CRLF and an explicit dark variant', async () => {
    const cwd = await project()
    const file = path.join(cwd, 'src/styles/globals.css')
    await mkdir(path.dirname(file), { recursive: true })
    const original = '@charset "UTF-8";\r\n@import "tailwindcss";\r\n@custom-variant dark (&:where(.night *));\r\n.my-rule { color: red }'
    await writeFile(file, original)
    const design = { baseColor: 'taupe', font: 'inter', radius: 'small' } as const
    await runInit({ cwd, ...design, skipInstall: true })
    const css = await readFile(file, 'utf8')
    expect(css).toMatch(/^@charset "UTF-8";\r\n\/\* @fictcn fonts:start/)
    expect(css.match(/@custom-variant dark/g)).toHaveLength(1)
    expect(css).toContain(original.slice(original.indexOf('@import')))
    expect(css).not.toMatch(/(?<!\r)\n/)
    const edited = css.replace('0.45rem', '999px')
    await writeFile(file, edited)
    await expect(runInit({ cwd, skipInstall: true })).rejects.toThrow(/Local changes/)
    expect(rewriteDesignCss(edited, design, design, { force: true })).toBe(css)
    expect(() => rewriteDesignCss(css + '/* @fictcn fonts:end */', design, {})).toThrow(/duplicate/)
    expect(() => rewriteDesignCss(css.replace('design:start', 'oops'), design, {})).toThrow(/Malformed/)
  })
})
