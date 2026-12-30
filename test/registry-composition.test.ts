import { describe, expect, it } from 'vitest'

import { DEFAULT_CONFIG } from '../src/core/constants'
import { getBuiltinComponent } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'
import { extractFictRegistryExports } from '../scripts/lib/fict-example-source.mjs'
import reference from './fixtures/react-registry.json'

function verifyModule(name: keyof typeof reference.modules) {
  const entry = getBuiltinComponent(name)
  expect(entry, name).not.toBeNull()
  const [main] = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
  const symbols = extractFictRegistryExports(main.content)
  expect(reference.modules[name].filter(symbol => !symbols.has(symbol)), name).toEqual([])
}

describe('Content and action slots', () => {
  it.each(['alert', 'button', 'button-group', 'item'] as const)('exposes the %s composition API', verifyModule)
})
describe('Menus, commands and navigation', () => {
  it.each(['tabs', 'breadcrumb', 'navigation-menu', 'menubar', 'context-menu', 'command'] as const)('exposes the %s composition API', verifyModule)
})
describe('Overlay composition', () => {
  it.each(['dialog', 'sheet', 'hover-card', 'popover', 'drawer', 'tooltip'] as const)('exposes the %s composition API', verifyModule)
})
describe('Responsive and internationalized layouts', () => {
  it.each(['direction', 'use-mobile'] as const)('exposes the %s composition API', verifyModule)
})
describe('bubble', () => {
  it.each(['bubble'] as const)('exposes the %s composition API', verifyModule)
})
describe('message', () => {
  it.each(['message'] as const)('exposes the %s composition API', verifyModule)
})
describe('attachment', () => {
  it.each(['attachment'] as const)('exposes the %s composition API', verifyModule)
})
describe('marker', () => {
  it.each(['marker'] as const)('exposes the %s composition API', verifyModule)
})
describe('trace', () => {
  it.each(['trace'] as const)('exposes the %s composition API', verifyModule)
})
describe('Transcript scroller', () => {
  it.each(['message-scroller'] as const)('exposes the %s composition API', verifyModule)
})
describe('Questionnaire', () => {
  it.each(['questionnaire'] as const)('exposes the %s composition API', verifyModule)
})
describe('Highlighting', () => {
  it.each(['use-highlighted-code'] as const)('exposes the %s composition API', verifyModule)
})
describe('code-block', () => {
  it.each(['code-block'] as const)('exposes the %s composition API', verifyModule)
})
describe('Field error and title', () => {
  it.each(['field'] as const)('exposes the %s composition API', verifyModule)
})
describe('Form control context', () => {
  it.each(['form'] as const)('exposes the %s composition API', verifyModule)
})
describe('One-time password patterns', () => {
  it.each(['input-otp'] as const)('exposes the %s composition API', verifyModule)
})
describe('Progress composition', () => {
  it.each(['progress'] as const)('exposes the %s composition API', verifyModule)
})
describe('Select controls', () => {
  it.each(['select'] as const)('exposes the %s composition API', verifyModule)
})
describe('Combobox collections', () => {
  it.each(['combobox'] as const)('exposes the %s composition API', verifyModule)
})
describe('Carousel controller', () => {
  it.each(['carousel'] as const)('exposes the %s composition API', verifyModule)
})
describe('Table hooks', () => {
  it('copies the Fict adapter without requiring a workspace installation', () => {
    const entry = getBuiltinComponent('use-table')!
    expect(entry.dependencies).toContain('@tanstack/table-core@9.0.0')
    const [file] = renderRegistryEntryFiles(entry, { ...DEFAULT_CONFIG, libDir: 'src/shared' })
    expect(file.relativePath).toBe('src/shared/hooks/use-table.ts')
    expect(file.content).toContain('export function useTable<')
    expect(file.content).not.toMatch(/@fictjs\/shadcn-table|@tanstack\/react/)
  })
})

describe('Chart compositions', () => {
  it.each(['chart'] as const)('exposes the %s composition API', verifyModule)
})
describe('Calendar day and range components', () => {
  it.each(['calendar'] as const)('exposes the %s composition API', verifyModule)
})
describe('Responsive sidebar', () => {
  it.each(['sidebar'] as const)('exposes the %s composition API', verifyModule)
})
describe('Notification regions and queues', () => {
  it.each(['toast'] as const)('exposes the %s composition API', verifyModule)
})
describe('Legacy notification entry points', () => {
  it('generates a toaster module alongside toast with the configured alias', () => {
    const files = renderRegistryEntryFiles(getBuiltinComponent('toast')!, {
      ...DEFAULT_CONFIG, componentsDir: 'src/kit', aliases: { base: '~' },
    })
    const entry = files.find(file => file.relativePath === 'src/kit/toaster.tsx')
    expect(entry?.content).toContain('export { Toaster, type ToasterProps } from "~/kit/toast"')
  })
  it('exposes the use-toast hook', () => verifyModule('use-toast'))
})

describe('Sonner toaster', () => {
  it.each(['sonner'] as const)('exposes the %s composition API', verifyModule)
})
describe('Component prop types', () => {
  it.each(['badge', 'button'] as const)('exposes the %s composition API', verifyModule)
})
describe('example', () => {
  it.each(['example'] as const)('exposes the %s composition API', verifyModule)
})

describe('Chat hook', () => {
  it('embeds the chat adapter under a consumer-defined library path', () => {
    const entry = getBuiltinComponent('use-chat')!
    expect(entry.dependencies).toEqual(['@types/json-schema@^7.0.15', 'ai@7.1.22', 'zod@^4.1.8'])
    const [file] = renderRegistryEntryFiles(entry, { ...DEFAULT_CONFIG, libDir: 'src/services' })
    expect(file.relativePath).toBe('src/services/hooks/use-chat.ts')
    expect(file.content).toContain('export function useChat<')
    expect(file.content).not.toMatch(/@fictjs\/shadcn-chat|@ai-sdk\/react/)
  })
})

it('installs the standalone form binding in the configured library folder', () => {
  const entry = getBuiltinComponent('use-form')!
  expect(entry.dependencies).toEqual(['@tanstack/form-core@1.20.0'])
  const [file] = renderRegistryEntryFiles(entry, { ...DEFAULT_CONFIG, libDir: 'src/shared' })
  expect(file.relativePath).toBe('src/shared/hooks/use-form.ts')
  expect(file.content).toContain('export function useForm<')
  expect(file.content).not.toMatch(/@fictjs\/shadcn-form|react-hook-form/)
})
