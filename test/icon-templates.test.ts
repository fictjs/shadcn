import { expect, it } from 'vitest'
import catalog from '../packages/icons/src/catalog-names.json'
import { transformIcons } from '../src/utils'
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


it('uses calendar-specific shapes, avoids collisions and preserves arbitrary attributes', () => {
  const input = [
    "import { IconPlaceholder as Glyph } from './icon-placeholder';",
    'const CheckIcon = 1',
    'const a = <Glyph lucide="CheckIcon" class="w-4" />',
    'const b = <Glyph lucide={"ChevronLeftIcon"} hugeicons="ArrowLeftIcon" {...props} />',
  ].join('\n')
  const output = transformIcons(input, { iconLibrary: 'hugeicons' })
  expect(output).toContain("import { CheckIcon as FictCheckIcon, CalendarChevronLeftIcon } from '@fictjs/shadcn-icons/hugeicons';")
  expect(output).toContain('<FictCheckIcon class="w-4" />')
  expect(output).toContain('<CalendarChevronLeftIcon {...props} />')
  expect(transformIcons(output, { iconLibrary: 'hugeicons' })).toBe(output)
  for (const extra of ['<Glyph lucide={dynamic} />', '<Glyph lucide="CustomIcon" />', 'Glyph']) {
    const mixed = input + '\nconst c = ' + extra
    expect(transformIcons(mixed, { iconLibrary: 'tabler' })).toBe(mixed)
  }
})

it('resolves catalog glyphs, legacy provider hints and conflicting library pairs', () => {
  const input = [
    "import { IconPlaceholder as Glyph } from './icon-placeholder';",
    'const a = <Glyph lucide="BellRing" radix="BellIcon" title="New" />',
    'const b = <Glyph lucide="InfoIcon" hugeicons="AlertCircleIcon" />',
    'const c = <Glyph lucide="InfoIcon" hugeicons="InformationCircleIcon" />',
  ].join('\n')
  const output = transformIcons(input, { iconLibrary: 'hugeicons' })
  expect(output).toContain("import { BellRing, RegistryInfoIcon, InfoIcon } from '@fictjs/shadcn-icons/hugeicons';")
  expect(output).toContain('<BellRing title="New" />')
  expect(output).toContain('<RegistryInfoIcon />')
  expect(output).toContain('<InfoIcon />')
})

it('resolves every full provider tuple even when its Lucide name is ambiguous', () => {
  const prefix = "import { IconPlaceholder } from './icon-placeholder'\n"
  for (const [name, row] of Object.entries(catalog)) {
    const attributes = Object.entries(row).map(([key, value]) => `${key}="${value}"`).join(' ')
    const source = prefix + `const icon = <IconPlaceholder ${attributes} />`
    const output = transformIcons(source, { iconLibrary: 'phosphor' })
    expect(output, name).toContain(`import { ${name} } from '@fictjs/shadcn-icons/phosphor'`)
    expect(output, name).toContain(`const icon = <${name} />`)
  }
})
