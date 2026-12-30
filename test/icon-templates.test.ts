import { expect, it } from 'vitest'
import {
  getIconModuleSpecifier, iconLibraries, parseImportTemplate, parseUsageTemplate,
} from '../packages/icons/src/templates'
import { PRESET_ICON_LIBRARIES } from '../packages/styles/src/preset'

it('exposes Fict imports for every preset library', () => {
  expect(Object.keys(iconLibraries).sort()).toEqual([...PRESET_ICON_LIBRARIES].sort())
  for (const lib of Object.values(iconLibraries)) {
    expect(getIconModuleSpecifier(lib.import)).toBe(lib.export)
    expect(lib.export).toBe('@fictjs/shadcn-icons/' + lib.name)
    expect(lib.packages.join(' ')).not.toContain('react')
    expect(parseUsageTemplate(lib.usage).componentName).toBe('ICON')
  }
})

it('preserves declarative wrapper attributes and finds the actual glyph import', () => {
  const template = 'import { Icon, Helper } from "render"\nimport { ICON } from "pack";'
  expect(parseImportTemplate(template)).toEqual([
    { moduleSpecifier: 'render', namedImports: ['Icon', 'Helper'] },
    { moduleSpecifier: 'pack', namedImports: ['ICON'] },
  ])
  expect(getIconModuleSpecifier(template)).toBe('pack')
  expect(getIconModuleSpecifier('import "./ICON"')).toBeUndefined()
  expect(parseUsageTemplate('<Icon icon={ICON} data-test="x" style={{ size: 3 }} strokeWidth={2} />')).toEqual({
    componentName: 'Icon', iconAttribute: 'icon',
    attributes: { 'data-test': '"x"', style: '{{ size: 3 }}', strokeWidth: '{2}' },
  })
  expect(parseUsageTemplate('malformed')).toEqual({ componentName: 'ICON', attributes: {} })
  expect(parseUsageTemplate('<Icon nope=' + '{'.repeat(100000) + ' />').attributes).toEqual({})
})
