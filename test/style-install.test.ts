import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import schema from '../schemas/fictcn.schema.json'
import { getStyleMap, styles } from '../packages/styles/src'
import { DEFAULT_CONFIG, listBuiltinComponentNames, loadConfig, renderComponentFiles, runAdd, runDiff, runInit } from '../src'
import { mapStyleGroups } from '../packages/styles/src/markers'
import { renderStyleGroups } from '../src/core/styles'

describe('component style installation', () => {
  it('resolves only explicit class groups and preserves defaults and user-defined markers', () => {
    const template = `cn('inline-flex', 'cn-button-size-default h-9 px-4 py-2', 'cn-brand', className)`
    expect(renderStyleGroups(template, 'tailwind-css-vars')).toBe(template)
    expect(renderStyleGroups(template, 'mira')).toBe(
      `cn('inline-flex', ${JSON.stringify(getStyleMap('mira')['cn-button-size-default'])}, 'cn-brand', className)`,
    )
    expect(schema.properties.style.enum).toEqual(['tailwind-css-vars', ...styles.map(style => style.name)])
  })

  it.each(styles)('uses $title for variant classes and keeps the component structure', ({ name }) => {
    const config = { ...DEFAULT_CONFIG, style: name }
    const source = renderComponentFiles('button', config)[0].content
    expect(source).toContain('group/button inline-flex')
    expect(source).toContain(getStyleMap(name)['cn-button-size-default'])
    expect(source).toContain(getStyleMap(name)['cn-button-variant-outline'])
    expect(source).not.toContain('cn-button')
    expect(renderComponentFiles('card', config)[0].content).toContain('group/card flex min-w-0 flex-col')
    expect(renderComponentFiles('input', config)[0].content).toContain(getStyleMap(name)['cn-input'])
  })

  it('accounts for every shared part in the reference style maps', () => {
    const parts = new Set(styles.flatMap(({ name }) => Object.keys(getStyleMap(name))))
    const used = new Set<string>()
    for (const component of listBuiltinComponentNames()) {
      for (const file of renderComponentFiles(component, DEFAULT_CONFIG)) {
        mapStyleGroups(file.content, key => {
          used.add(key)
          return undefined
        })
      }
    }
    // The primitives resolve logical sides to physical data-side attributes.
    // Other bases need different markup for their menus, drawers and viewport.
    const equivalents = new Map([
      ['cn-context-menu-subcontent', 'cn-context-menu-sub-content'],
      ['cn-dropdown-menu-subcontent', 'cn-dropdown-menu-sub-content'],
      ['cn-drawer-content', 'cn-drawer-popup'],
      ['cn-drawer-handle', 'cn-drawer-swipe-handle'],
      ['cn-drawer-header', 'cn-drawer-header-base'],
      ['cn-drawer-footer', 'cn-drawer-footer-base'],
      ['cn-navigation-menu-popup', 'cn-navigation-menu-viewport'],
    ])
    const missing = [...parts].filter(part => !/-(aria|ui-sdk|logical)$/.test(part)
      && !used.has(part) && !used.has(equivalents.get(part) ?? ''))
    // OTP uses real input carets. Translucency is applied by designCss.
    expect(missing.sort()).toEqual(['cn-input-otp-caret-line', 'cn-menu-translucent'])
  })

  it.each(styles)('connects named group selectors to parents in the installed $name components', ({ name }) => {
    const source = listBuiltinComponentNames().flatMap(component =>
      renderComponentFiles(component, { ...DEFAULT_CONFIG, style: name }).map(file => file.content),
    ).join('\n')
    const groups = new Set([...source.matchAll(/(?:[\s"'])group\/([\w-]+)/g)].map(match => match[1]))
    const needed = new Set([...source.matchAll(/\bgroup-[^\s:/]+\/([\w-]+):/g)].map(match => match[1]))
    expect(needed.size).toBeGreaterThan(20)
    expect([...needed].filter(group => !groups.has(group))).toEqual([])
  })

  it('persists a validated style without changing initialized projects on re-init', async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), 'fictcn-style-'))
    try {
      await writeFile(path.join(cwd, 'package.json'), '{}')
      await runInit({ cwd, style: 'mira', skipInstall: true })
      expect((await loadConfig(cwd)).style).toBe('mira')
      await runAdd({ cwd, components: ['button', 'card'], skipInstall: true })
      const file = path.join(cwd, 'src/components/ui/button.tsx')
      expect(await readFile(file, 'utf8')).toContain('h-7 gap-1 px-2')
      expect((await runDiff({ cwd })).changed).toEqual([])
      await expect(runInit({ cwd, style: 'nova', skipInstall: true })).rejects.toThrow(/initialized project/)
      expect((await loadConfig(cwd)).style).toBe('mira')
      await writeFile(path.join(cwd, 'fictcn.json'), '{"style":"constructor"}')
      await expect(loadConfig(cwd)).rejects.toThrow(/style/)
    } finally {
      await rm(cwd, { force: true, recursive: true })
    }
  })
})
