import { describe, expect, it } from 'vitest'

import reference from './fixtures/react-registry.json'
import { DEFAULT_CONFIG } from '../src/core/constants'
import { getBuiltinBlock } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'

function recipe(name: string) {
  const block = getBuiltinBlock(name)!
  const files = renderRegistryEntryFiles(block, { ...DEFAULT_CONFIG, componentsDir: 'src/ui', aliases: { base: '~' } })
  const source = files.map(file => file.content).join('\n')
  expect(source, name).not.toContain('@/components/ui')
  expect(source, name).toContain('~/ui/')
  const imports = Array.from(source.matchAll(/from ['"]~\/(?:ui|lib\/hooks|lib)\/([\w-]+)['"]/g), match => match[1])
  expect(new Set(block.registryDependencies), name).toEqual(new Set(imports))
  return source
}

describe('Authentication forms', () => {
  it('ships distinct layouts with labelled fields, opt-in handlers and no navigation by default', () => {
    for (const kind of ['signup', 'login']) {
      const variants = [1, 2, 3, 4, 5].map(i => recipe(kind + '-0' + i))
      for (const source of variants) {
        expect(source).toContain('event.preventDefault()')
        expect(source).toContain("for={id() + '-email'}")
        expect(source).toContain('type="email"')
        expect(source).toContain('await props.onSubmit(data)')
        expect(source).not.toMatch(/localStorage|fetch\(|console\./)
      }
      expect(variants[1]).toContain('md:grid-cols-2')
      expect(variants[2]).toContain('bg-muted')
      expect(variants[3]).toContain('overflow-hidden md:grid-cols-2')
      expect(variants[4]).not.toContain('type="password"')
      expect(variants[0].includes("data.delete('confirmation')")).toBe(kind === 'signup')
    }
  })
})

describe('Verification codes', () => {
  it('guards submit and resend while a request is in progress', () => {
    for (const id of [1, 2, 3, 4, 5]) {
      const source = recipe('otp-0' + id)
      expect(source).toContain('pattern={REGEXP_ONLY_DIGITS}')
      expect(source).toContain('required')
      expect(source).toContain('if (busy()) return')
      expect(source).toContain('await props.onVerify(code)')
      expect(source).toContain('await props.onResend()')
    }
  })
})

describe('Sidebar navigation', () => {
  it('renders distinct grouped, collapsible, nested, floating and dropdown variants', () => {
    const variants = ['<SidebarGroupLabel>', '<CollapsibleTrigger', '<SidebarMenuSub>', 'variant="floating"', '<CollapsibleTrigger asChild>', '<DropdownMenuContent']
    for (const [i, part] of variants.entries()) {
      const source = recipe('sidebar-0' + (i + 1))
      expect(source).toContain(part)
      expect(source).toContain('<SidebarProvider')
      expect(source).toContain('mobile(false)')
    }
  })
})

describe('Sidebar composition demos', () => {
  it('uses the part advertised by every sidebar example', () => {
    const parts = {
      controlled: 'open={expanded}', header: '<SidebarHeader>', footer: '<SidebarFooter>',
      group: '<SidebarGroup>', 'group-action': '<SidebarGroupAction', 'group-collapsible': '<Collapsible',
      menu: '<SidebarMenu>', 'menu-action': '<SidebarMenuAction', 'menu-badge': '<SidebarMenuBadge>',
      'menu-sub': '<SidebarMenuSub>', 'menu-collapsible': '<CollapsibleTrigger asChild>',
    }
    for (const [suffix, part] of Object.entries(parts)) {
      expect(recipe('demo-sidebar-' + suffix)).toContain(part)
    }
  })
})

describe('Sidebar mail and workspace panels', () => {
  it('includes team switching, inset navigation, search, popovers and nested files', () => {
    const signatures = ['Switch workspace', 'variant="inset"', 'Search messages', '<PopoverContent', 'button.tsx']
    for (const [i, signature] of signatures.entries()) {
      expect(recipe('sidebar-' + String(i + 7).padStart(2, '0'))).toContain(signature)
    }
  })
})

describe('Calendar and settings panels', () => {
  it('supports right and dual sidebars, settings in a dialog and sticky site headers', () => {
    for (const [name, signature] of [
      ['sidebar-12', '<Calendar mode="single"'], ['sidebar-13', '<DialogContent'], ['sidebar-14', 'side="right"'],
      ['sidebar-15', 'aria-label="Schedules"'], ['sidebar-16', 'sticky top-0'], ['v0-sidebar-16', '<NavigationMenuLink asChild>'],
    ]) {
      expect(recipe(name)).toContain(signature)
    }
  })
})

describe('Button showcase', () => {
  it('uses the registry button inside a full-height centered surface', () => {
    const source = recipe('button-01')
    expect(source).toContain('bg-linear-to-r')
    expect(source).toContain('place-items-center')
    expect(source).toContain('Amazing Button')
  })
})

describe('Dashboard', () => {
  it('includes the visitor series and all report rows beside the dashboard in a custom blocks directory', () => {
    const files = renderRegistryEntryFiles(getBuiltinBlock('dashboard-01')!, { ...DEFAULT_CONFIG, componentsDir: 'src/screens/ui' })
    expect(files.map(file => file.relativePath)).toEqual([
      'src/screens/blocks/dashboard-01.tsx', 'src/screens/blocks/dashboard-01-analytics.tsx',
      'src/screens/blocks/dashboard-01-reports.tsx', 'src/screens/blocks/dashboard-01-data.ts',
    ])
    expect(files[0].content).toContain("from './dashboard-01-reports'")
    expect(files[2].content).toContain("from './dashboard-01-data'")
    expect(files[3].content.match(/date: "2024-/g)).toHaveLength(91)
    expect(files[3].content.match(/id: \d+, header:/g)).toHaveLength(68)
  })

  it('converts all dashboard modules for JavaScript consumers', () => {
    const files = renderRegistryEntryFiles(getBuiltinBlock('dashboard-01')!, { ...DEFAULT_CONFIG, tsx: false })
    expect(files.map(file => file.relativePath.split('/').pop())).toEqual([
      'dashboard-01.jsx', 'dashboard-01-analytics.jsx', 'dashboard-01-reports.jsx', 'dashboard-01-data.js',
    ])
    expect(files[0].content).toContain('./dashboard-01-analytics')
    expect(files[2].content).toContain('./dashboard-01-data')
    expect(files[2].content).not.toContain('type ReportActions')
    expect(files[3].content).not.toContain('interface DashboardTableRow')
  })

  it('installs the table and sorting adapters alongside dashboard controls', () => {
    const source = recipe('dashboard-01')
    for (const marker of ['useTable(', 'useSortable(', '<ChartPlot ', '<DrawerContent ', 'aria-sort=', 'Select page']) {
      expect(source).toContain(marker)
    }
  })
})

describe('Deployment list', () => {
  it('combines filter controls, keyboard hints and an empty state', () => {
    const source = recipe('new-components-01')
    expect(source).toContain('<Empty>')
    expect(source).toContain('<ItemGroup>')
    expect(source).toContain("event.key === 'Escape'")
  })
})

describe('preview gallery', () => {
  it('includes every card mounted by the reference page', () => {
    const source = recipe('preview')
    expect(source).toContain('from "~/lib/example-icons"')
    const cards = Array.from(source.matchAll(/<(?:Tile|Metric|Card)\b[^>]*?\b(?:name|data-preview)="([^"]+)"/g), match => match[1])
    expect(cards.sort()).toEqual(reference.previews.preview)
  })
})

describe('preview-02 gallery', () => {
  it('includes every card mounted by the reference page', () => {
    const source = recipe('preview-02')
    for (const card of reference.previews['preview-02']) {
      expect(source, card).toContain('name="' + card + '"')
    }
  })
})

describe('preview-03 gallery', () => {
  it('includes every card mounted by the reference page', () => {
    const source = recipe('preview-03')
    for (const card of reference.previews['preview-03']) {
      expect(source, card).toContain('name="' + card + '"')
    }
  })
})
