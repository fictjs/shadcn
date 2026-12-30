import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { DEFAULT_CONFIG } from '../src/core/constants'
import { getBuiltinComponent, listBuiltinComponentNames } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'
import {
  extractFictPackageDependencies,
  extractFictRegistryDependencies,
  extractFictRegistryExports,
  loadFictExampleSource,
  missingUsageDependencies,
  validateFictExampleSource,
  validateFictRegistryImports,
} from '../scripts/lib/fict-example-source.mjs'

const repositoryExampleRoot = path.join(process.cwd(), 'apps/v4/content/examples/fict')
const repositoryDocsRoot = path.join(process.cwd(), 'apps/v4/content/docs/components/fict')
const previewCatalog = JSON.parse(fs.readFileSync(
  path.join(process.cwd(), 'apps/v4/content/docs/components/fict/preview-catalog.json'),
  'utf8'
)) as Record<string, string[]>

function expectCuratedFamily(family: string) {
  for (const previewName of previewCatalog[family]) {
    const source = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: family,
      previewName,
    })
    expect(source, previewName).not.toBeNull()
    expect(source, previewName).not.toContain('import * as UI')
  }
}

describe('Fict website example sources', () => {
  it('separates extra Usage imports from transitive component and package dependencies', () => {
    const entries = new Map([
      ['table', { registryDependencies: ['button'], dependencies: ['@tanstack/table-core@9.0.0'] }],
      ['button', { dependencies: ['@fictjs/id'] }],
      ['use-chat', { dependencies: ['ai@7.1.22'] }],
    ])
    const usage = `
      import { useId } from '@fictjs/id'
      import { createChat } from '@shadcn/helpers/ai-sdk'
      import { createColumnHelper } from '@tanstack/table-core'
      import { AbstractChat } from 'ai/ui'
      import { Button } from '@/components/ui/button'
      import { useChat } from '@/lib/hooks/use-chat'
    `
    expect(missingUsageDependencies(usage, entries, ['table'])).toEqual({
      registryDependencies: ['use-chat'], dependencies: ['@shadcn/helpers@0.3.0'],
    })
    expect(missingUsageDependencies(usage, entries, ['table', 'use-chat'], ['@shadcn/helpers@0.3.0'])).toEqual({
      registryDependencies: [], dependencies: [],
    })
    expect(() => missingUsageDependencies(usage, entries, ['unknown'])).toThrow('unknown')
  })

  it('loads a curated Fict source with a stable trailing newline', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fict-example-source-'))
    const componentRoot = path.join(root, 'button')
    fs.mkdirSync(componentRoot, { recursive: true })
    fs.writeFileSync(
      path.join(componentRoot, 'button-size.tsx'),
      "import { Button } from '@/components/ui/button'\n\nexport default function ButtonSizeExample() {\n  return <Button size=\"sm\">Small</Button>\n}\n",
      'utf8'
    )

    expect(loadFictExampleSource({
      exampleRoot: root,
      componentName: 'button',
      previewName: 'button-size',
    })).toMatch(/<Button size="sm">Small<\/Button>\n}\n$/)
    expect(loadFictExampleSource({
      exampleRoot: root,
      componentName: 'button-group',
      previewName: 'button-size',
    })).toMatch(/<Button size="sm">Small<\/Button>/)
    expect(loadFictExampleSource({
      exampleRoot: root,
      componentName: 'button',
      previewName: 'button-demo',
    })).toBeNull()

    fs.rmSync(root, { recursive: true, force: true })
  })

  it('derives registry dependencies from curated UI imports', () => {
    const source = `import { Button } from '@/components/ui/button'
import { ButtonGroup } from "@/components/ui/button-group"
import { formatNumber } from '@/lib/utils'

export default function Demo() { return <ButtonGroup><Button>{formatNumber(2800)}</Button></ButtonGroup> }`

    expect(extractFictRegistryDependencies(source)).toEqual(['button', 'button-group', 'utils'])
    expect(extractFictRegistryDependencies("import { renderElement } from '@/lib/primitives/render-element'")).toEqual(['render-element'])
    expect(extractFictPackageDependencies("import { createColumnHelper } from '@tanstack/table-core'")).toEqual(['@tanstack/table-core@9.0.0'])
    expect(() => validateFictRegistryImports(source, new Map([['button', new Set(['Button'])], ['button-group', new Set(['ButtonGroup'])], ['utils', new Set(['clamp'])]]))).toThrow('utils.formatNumber')
  })

  it('records validator package versions from actual imports and rejects private paths', () => {
    const sample = `import { z } from 'zod'
import * as v from 'valibot'
// import { missing } from 'some-library'
export default function Demo() { return null }`
    expect(extractFictPackageDependencies(sample)).toEqual(['valibot@1.5.0', 'zod@^4.1.8'])
    expect(extractFictPackageDependencies("import { createChat } from '@shadcn/helpers/ai-sdk'")).toEqual(['@shadcn/helpers@0.3.0'])
    expect(extractFictPackageDependencies("import { isToolUIPart } from 'ai/ui'")).toEqual(['ai@7.1.22'])
    expect(extractFictPackageDependencies("import { useId } from '@fictjs/id'")).toEqual(['@fictjs/id@^0.5.0'])
    expect(() => validateFictExampleSource(sample + "\nimport '@fictjs/id/private'")).toThrow('non-registry')
    expect(extractFictPackageDependencies("import { Check } from 'lucide'")).toEqual(['lucide@0.474.0'])
    expect(() => validateFictExampleSource(sample)).not.toThrow()
    expect(() => validateFictExampleSource(sample.replace("'zod'", "'zod/internal'"))).toThrow('non-registry')
    expect(() => validateFictExampleSource(sample + "\nimport 'react'")).toThrow('non-registry')
  })

  it('tracks public hooks and checks their exports without admitting private files', () => {
    const source = `import { useIsMobile as mobile } from '@/lib/hooks/use-mobile'
import { Button } from '@/components/ui/button'
export default function Demo() { return <Button>{mobile()() ? 'Tap' : 'Click'}</Button> }`
    const exports = new Map([['use-mobile', new Set(['useIsMobile'])], ['button', new Set(['Button'])]])
    expect(extractFictRegistryDependencies(source)).toEqual(['button', 'use-mobile'])
    expect(extractFictRegistryExports("export type { A, B as Renamed } from './types'")).toEqual(new Set(['A', 'Renamed']))
    expect(() => validateFictExampleSource(source)).not.toThrow()
    expect(() => validateFictRegistryImports(source, exports)).not.toThrow()
    expect(() => validateFictRegistryImports(source.replace('useIsMobile', 'useWidth'), exports)).toThrow('useWidth')
    expect(() => validateFictExampleSource(source.replace('hooks/', 'primitives/'))).toThrow('non-registry')
    expect(() => validateFictExampleSource(source.replace('hooks/', 'hooks/../'))).toThrow('non-registry')
  })

  it('provides explicit Fict source for every catalog preview', () => {
    for (const family of Object.keys(previewCatalog)) {
      expectCuratedFamily(family)
    }
  })

  it('keeps a semantic source contract for every preview family', () => {
    const testSource = fs.readFileSync(path.join(process.cwd(), 'test/website-example-source.test.ts'), 'utf8')
    const coveredFamilies = new Set(
      [...testSource.matchAll(/expectCuratedFamily\('([^']+)'\)/g)].map(match => match[1]),
    )

    expect([...coveredFamilies].sort()).toEqual(Object.keys(previewCatalog).sort())
  })

  it('shows messaging, code and form interactions with the exported compound parts', () => {
    expectCuratedFamily('qr-code')
    expectCuratedFamily('example')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'example', previewName: 'demo' })).toContain("function Demo")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'example', previewName: 'component-example' })).toContain("ComponentExample")
    expectCuratedFamily('attachment')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'attachment', previewName: 'attachment-example' })).toContain("AttachmentTriggers")
    expectCuratedFamily('bubble')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'bubble', previewName: 'bubble-example' })).toContain("BubbleReactionsButtons")
    expectCuratedFamily('code-block')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'code-block', previewName: 'code-block-example' })).toContain("function CodeBlockStreamed")
    expectCuratedFamily('marker')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'marker', previewName: 'marker-example' })).toContain("MarkerDrawer")
    expectCuratedFamily('message')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'message', previewName: 'message-example' })).toContain("<StructuredMessage />")
    expectCuratedFamily('message-scroller')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'message-scroller', previewName: 'message-scroller-example' })).toContain("conversation.messages()")
    expectCuratedFamily('questionnaire')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'questionnaire', previewName: 'questionnaire-example' })).toContain("QuestionnaireCardQuestions")
    expectCuratedFamily('trace')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'trace', previewName: 'trace-example' })).toContain("lastAssistantMessageIsCompleteWithApprovalResponses")
    const demos = {
      'qr-code': ['<QRCode value={value}', 'title="Share a link"', '<Input aria-label="QR code text"'],
      example: ['<ExampleWrapper', '<Example title="Status"', '<Example title="Actions"'],
      attachment: ['<AttachmentTrigger', 'aria-pressed={details}', 'removed = true'],
      bubble: ['<Bubble align="end"', '<BubbleReactions>'],
      'code-block': ['<CodeBlockCopyButton value={value}', "useHighlightedCode(value, 'ts')", 'wrap={wrapped} lineNumbers'],
      marker: ['<Marker variant="separator"', '<MarkerIcon>'],
      message: ['<MessageAvatar>', '<Bubble align="end"', '<MessageFooter>Delivered'],
      'message-scroller': ['<MessageScrollerProvider autoScroll', '<MessageScrollerButton direction="start"', '<MessageScrollerButton />'],
      questionnaire: ['<QuestionnaireProgress', '<QuestionnaireItem name="goal"', '<QuestionnaireSubmit'],
      trace: ['<TraceCollapsibleContent>', "part.state === 'output-error'", 'part.toolCallId', "part.type === 'source-url'"],
    }
    for (const [family, markers] of Object.entries(demos)) {
      const source = loadFictExampleSource({
        exampleRoot: repositoryExampleRoot, componentName: family, previewName: family + '-demo',
      })
      for (const marker of markers) expect(source, family).toContain(marker)
    }
  })

  it('allows public Fict macros without allowing internal or unrelated packages', () => {
    const example = "import { $state } from 'fict'\nexport default function Demo() { return $state(1) }"
    expect(() => validateFictExampleSource(example)).not.toThrow()
    expect(() => validateFictExampleSource(example.replace("'fict'", "'fict/internal'"))).toThrow('non-registry')
    expect(() => validateFictExampleSource(example.replace("'fict'", "'fict-extra'"))).toThrow('non-registry')
  })

  it('only imports symbols exported by the Fict registry', () => {
    const registryExports = new Map(
      listBuiltinComponentNames().map(componentName => {
        const entry = getBuiltinComponent(componentName)
        expect(entry, componentName).not.toBeNull()
        const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)[0].content
        return [componentName, extractFictRegistryExports(source)]
      }),
    )

    for (const [family, previewNames] of Object.entries(previewCatalog)) {
      for (const previewName of new Set(previewNames)) {
        const source = loadFictExampleSource({
          exampleRoot: repositoryExampleRoot,
          componentName: family,
          previewName,
        })
        validateFictRegistryImports(source!, registryExports, `${family}/${previewName}`)
      }
    }
  })

  it('uses valid named Fict registry imports in every component Usage section', () => {
    const registryExports = new Map(
      listBuiltinComponentNames().map(componentName => {
        const entry = getBuiltinComponent(componentName)
        const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)[0].content
        return [componentName, extractFictRegistryExports(source)]
      }),
    )

    for (const fileName of fs.readdirSync(repositoryDocsRoot).filter(file => file.endsWith('.mdx'))) {
      const sourcePath = path.join(repositoryDocsRoot, fileName)
      const docs = fs.readFileSync(sourcePath, 'utf8')
      expect(docs, fileName).not.toMatch(/^import \* as /m)
      validateFictRegistryImports(docs, registryExports, sourcePath)
    }
  })

  it('provides curated Fict source for every Button preview', () => {
    expectCuratedFamily('button')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'button', previewName: 'button-example' })).toContain("ButtonInvalidStates")

    const sizeSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'button',
      previewName: 'button-size',
    })
    expect(sizeSource).toContain('size="xs"')
    expect(sizeSource).toContain('size="icon-xs"')
    expect(sizeSource).toContain('size="icon-lg"')

    const asChildSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'button',
      previewName: 'button-aschild',
    })
    expect(asChildSource).toContain('<Button asChild><a href="/examples/authentication">Login</a></Button>')
  })

  it('provides curated Fict source for every Accordion preview', () => {
    expectCuratedFamily('accordion')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'accordion', previewName: 'accordion-example' })).toContain("AccordionMultiple")

    const multipleSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'accordion',
      previewName: 'accordion-multiple',
    })
    expect(multipleSource).toContain('type="multiple"')
    expect(multipleSource).toContain('defaultValue={["notifications"]}')

    const disabledSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'accordion',
      previewName: 'accordion-disabled',
    })
    expect(disabledSource).toContain('<AccordionItem value="item-2" disabled>')

    const rtlSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'accordion',
      previewName: 'accordion-rtl',
    })
    expect(rtlSource).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(rtlSource).toContain('سينتهي صلاحية الرابط خلال 24 ساعة.')
    expect(rtlSource).toContain('השינויים יבואו לידי ביטוי במחזור החיוב הבא.')
    expect(rtlSource).not.toContain('language-selector')
  })

  it('provides curated Fict source for every Dialog preview', () => {
    expectCuratedFamily('dialog')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'dialog', previewName: 'dialog-example' })).toContain("DialogChatSettings")

    const demoSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'dialog',
      previewName: 'dialog-demo',
    })
    expect(demoSource).toContain('<DialogContent class="sm:max-w-sm">')
    expect(demoSource).toContain('<DialogTrigger asChild>')

    const rtlSource = loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'dialog',
      previewName: 'dialog-rtl',
    })
    expect(rtlSource).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(rtlSource).not.toContain('language-selector')
  })

  it('keeps every Badge source aligned with its rendered preview', () => {
    expectCuratedFamily('badge')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'badge', previewName: 'badge-example' })).toContain("Custom Colors")

    const docs = fs.readFileSync(
      path.join(process.cwd(), 'apps/v4/content/docs/components/fict/badge.mdx'),
      'utf8',
    )
    expect(docs).toContain('import { Badge } from "@/components/ui/badge"')
    expect(docs).not.toContain('import * as Badge')

    const loadBadge = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'badge',
      previewName,
    })!

    expect(loadBadge('badge-demo').match(/<Badge(?:\s|>)/g)).toHaveLength(4)
    expect(loadBadge('badge-variants')).toContain('<Badge variant="ghost">Ghost</Badge>')
    expect(loadBadge('badge-icon')).toContain('<BadgeCheckIcon data-icon="inline-start" />Verified')
    expect(loadBadge('badge-icon')).toContain('Bookmark<BookmarkIcon data-icon="inline-end" />')
    expect(loadBadge('badge-spinner')).toContain('<Spinner data-icon="inline-start" />Deleting')
    expect(loadBadge('badge-link')).toContain('<Badge asChild>')
    expect(loadBadge('badge-link')).toContain('<a href="#link">')
    expect(loadBadge('badge-colors').match(/<Badge(?:\s|>)/g)).toHaveLength(5)
    expect(loadBadge('badge-rtl').match(/<Badge(?:\s|>)/g)).toHaveLength(6)
    expect(loadBadge('badge-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
  })

  it('keeps every Alert source aligned with its rendered preview', () => {
    expectCuratedFamily('alert')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'alert', previewName: 'alert-example' })).toContain("AlertAction")

    const loadAlert = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'alert',
      previewName,
    })!

    expect(loadAlert('alert-demo').match(/<Alert(?:\s|>)/g)).toHaveLength(2)
    expect(loadAlert('alert-demo')).toContain('Payment successful')
    expect(loadAlert('alert-basic')).toContain('Account updated successfully')
    expect(loadAlert('alert-destructive')).toContain('<Alert variant="destructive">')
    expect(loadAlert('alert-action')).toContain('<Button size="sm" variant="outline">')
    expect(loadAlert('alert-action')).toContain('Enable')
    expect(loadAlert('alert-colors')).toContain('border-amber-500/50')
    expect(loadAlert('alert-colors')).toContain('to continue using the service.')
    expect(loadAlert('alert-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadAlert('alert-rtl')).toContain('translations[language].map')
  })

  it('keeps every Alert Dialog source aligned with its rendered preview', () => {
    expectCuratedFamily('alert-dialog')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'alert-dialog', previewName: 'alert-dialog-example' })).toContain("AlertDialogMedia")

    const loadDialog = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'alert-dialog',
      previewName,
    })!

    expect(loadDialog('alert-dialog-demo')).toContain('Are you absolutely sure?')
    expect(loadDialog('alert-dialog-basic')).toContain('<AlertDialogTrigger asChild>')
    expect(loadDialog('alert-dialog-small')).toContain('<AlertDialogContent size="sm">')
    expect(loadDialog('alert-dialog-media')).toContain('<AlertDialogMedia>')
    expect(loadDialog('alert-dialog-small-media')).toContain('<BluetoothIcon />')
    expect(loadDialog('alert-dialog-destructive')).toContain('<AlertDialogAction variant="destructive">')
    expect(loadDialog('alert-dialog-destructive')).toContain('<a href="#settings">Settings</a>')
    expect(loadDialog('alert-dialog-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadDialog('alert-dialog-rtl')).toContain('translations[language].map')
  })

  it('keeps every Aspect Ratio source aligned with its rendered preview', () => {
    expectCuratedFamily('aspect-ratio')

    const loadAspectRatio = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'aspect-ratio',
      previewName,
    })!

    expect(loadAspectRatio('aspect-ratio-demo')).toContain('ratio={16 / 9}')
    expect(loadAspectRatio('aspect-ratio-square')).toContain('ratio={1}')
    expect(loadAspectRatio('aspect-ratio-portrait')).toContain('ratio={9 / 16}')
    expect(loadAspectRatio('aspect-ratio-portrait')).not.toContain('ratio={3 / 4}')
    expect(loadAspectRatio('aspect-ratio-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadAspectRatio('aspect-ratio-rtl')).toContain('<figcaption')
    for (const previewName of previewCatalog['aspect-ratio']) {
      expect(loadAspectRatio(previewName)).toContain('src="https://avatar.vercel.sh/shadcn1"')
      expect(loadAspectRatio(previewName)).toContain('alt="Photo"')
    }
  })

  it('keeps every Avatar source aligned with its rendered preview', () => {
    expectCuratedFamily('avatar')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'avatar', previewName: 'avatar-example' })).toContain("AvatarGroupCount")

    const loadAvatar = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'avatar',
      previewName,
    })!

    expect(loadAvatar('avatar-demo').match(/<Avatar(?:\s|>)/g)).toHaveLength(5)
    expect(loadAvatar('avatar-badge')).toContain('<AvatarBadge class="bg-green-600 dark:bg-green-800" />')
    expect(loadAvatar('avatar-badge-icon')).toContain('<AvatarBadge><PlusIcon /></AvatarBadge>')
    expect(loadAvatar('avatar-group').match(/<Avatar(?:\s|>)/g)).toHaveLength(3)
    expect(loadAvatar('avatar-group-count')).toContain('<AvatarGroupCount>+3</AvatarGroupCount>')
    expect(loadAvatar('avatar-group-count-icon')).toContain('<AvatarGroupCount><PlusIcon /></AvatarGroupCount>')
    expect(loadAvatar('avatar-size')).toContain('<Avatar size="sm">')
    expect(loadAvatar('avatar-size')).toContain('<Avatar size="lg">')
    expect(loadAvatar('avatar-dropdown')).toContain('<DropdownMenuTrigger asChild>')
    expect(loadAvatar('avatar-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
  })

  it('keeps every Breadcrumb source aligned with its rendered preview', () => {
    expectCuratedFamily('breadcrumb')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'breadcrumb', previewName: 'breadcrumb-example' })).toContain("BreadcrumbLink asChild")

    const loadBreadcrumb = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'breadcrumb',
      previewName,
    })!

    expect(loadBreadcrumb('breadcrumb-demo')).toContain('<DropdownMenuTrigger asChild>')
    expect(loadBreadcrumb('breadcrumb-demo')).toContain('<BreadcrumbEllipsis />')
    expect(loadBreadcrumb('breadcrumb-basic').match(/<BreadcrumbItem>/g)).toHaveLength(3)
    expect(loadBreadcrumb('breadcrumb-separator').match(/<DotIcon \/>/g)).toHaveLength(2)
    expect(loadBreadcrumb('breadcrumb-dropdown')).toContain('<ChevronDownIcon />')
    expect(loadBreadcrumb('breadcrumb-ellipsis')).toContain('<BreadcrumbEllipsis />')
    expect(loadBreadcrumb('breadcrumb-link')).toContain('href="/components"')
    expect(loadBreadcrumb('breadcrumb-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadBreadcrumb('breadcrumb-rtl')).toContain('פירורי לחם')
  })

  it('keeps every Card source aligned with its rendered preview', () => {
    expectCuratedFamily('card')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'card', previewName: 'card-example' })).toContain("spacingOptions")

    const loadCard = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'card',
      previewName,
    })!

    expect(loadCard('card-demo')).toContain('<CardAction><Button variant="link">Sign Up</Button>')
    expect(loadCard('card-demo')).toContain('<Input id="password" type="password" required />')
    expect(loadCard('card-small')).toContain('<Card size="sm"')
    expect(loadCard('card-small')).toContain('This card uses the small size variant.')
    expect(loadCard('card-image')).toContain('<Badge variant="secondary">Featured</Badge>')
    expect(loadCard('card-image')).toContain('alt="Event cover"')
    expect(loadCard('card-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadCard('card-rtl')).toContain('התחבר לחשבון שלך')
  })

  it('keeps every Collapsible source aligned with its rendered preview', () => {
    expectCuratedFamily('collapsible')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'collapsible', previewName: 'collapsible-example' })).toContain("CollapsibleFileTree")

    const loadCollapsible = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'collapsible',
      previewName,
    })!

    expect(loadCollapsible('collapsible-demo')).toContain('let open = $state(false)')
    expect(loadCollapsible('collapsible-demo')).toContain('Order #4189')
    expect(loadCollapsible('collapsible-basic')).toContain('Product details')
    expect(loadCollapsible('collapsible-settings')).toContain('aria-label="Radius X expanded"')
    expect(loadCollapsible('collapsible-file-tree')).toContain("const files = ['app.tsx'")
    expect(loadCollapsible('collapsible-file-tree')).toContain('<TabsTrigger value="outline">Outline</TabsTrigger>')
    expect(loadCollapsible('collapsible-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadCollapsible('collapsible-rtl')).toContain('הזמנה #4189')
  })

  it('keeps every Kbd source aligned with its rendered preview', () => {
    expectCuratedFamily('kbd')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'kbd', previewName: 'kbd-example' })).toContain("Save Changes")
    const loadKbd = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'kbd', previewName })!
    expect(loadKbd('kbd-demo').match(/<Kbd(?:\s|>)/g)).toHaveLength(6)
    expect(loadKbd('kbd-group')).toContain('to open the command palette')
    expect(loadKbd('kbd-button')).toContain('Accept <Kbd>⏎</Kbd>')
    expect(loadKbd('kbd-tooltip')).toContain('Save Changes <Kbd>S</Kbd>')
    expect(loadKbd('kbd-input-group')).toContain('placeholder="Search..."')
    expect(loadKbd('kbd-rtl')).toContain("let language = $state<'ar' | 'he' | 'en'>('ar')")
  })

  it('keeps every Label source aligned with its rendered preview', () => {
    expectCuratedFamily('label')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'label', previewName: 'label-example' })).toContain("Label")
    const demo = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'label', previewName: 'label-demo' })!
    const rtl = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'label', previewName: 'label-rtl' })!
    expect(demo).toContain('<Checkbox id="label-terms" />')
    expect(demo).toContain('<Label for="label-terms">Accept terms and conditions</Label>')
    expect(rtl).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(rtl).toContain('<Label for="label-terms-rtl">{translations[language]}</Label>')
  })

  it('keeps every Spinner source aligned with its rendered preview', () => {
    expectCuratedFamily('spinner')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'spinner', previewName: 'spinner-example' })).toContain("SpinnerInInputGroup")
    const loadSpinner = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'spinner', previewName })!
    expect(loadSpinner('spinner-demo')).toContain('Processing payment...')
    expect(loadSpinner('spinner-size').match(/<Spinner(?:\s|\/)/g)).toHaveLength(4)
    expect(loadSpinner('spinner-button').match(/<Button(?:\s|>)/g)).toHaveLength(3)
    expect(loadSpinner('spinner-badge').match(/<Badge(?:\s|>)/g)).toHaveLength(3)
    expect(loadSpinner('spinner-input-group')).toContain('<InputGroupTextarea')
    expect(loadSpinner('spinner-input-group')).toContain('<ArrowUpIcon />')
    expect(loadSpinner('spinner-custom')).toContain('<LoaderIcon role="status"')
    expect(loadSpinner('spinner-empty')).toContain('Do not refresh the page.')
    expect(loadSpinner('spinner-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
  })

  it('keeps every Separator source aligned with its rendered preview', () => {
    expectCuratedFamily('separator')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'separator', previewName: 'separator-example' })).toContain("Separator")
    const loadSeparator = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'separator', previewName })!
    expect(loadSeparator('separator-demo')).toContain('The Foundation for your Design System')
    expect(loadSeparator('separator-vertical').match(/orientation="vertical"/g)).toHaveLength(2)
    expect(loadSeparator('separator-menu')).toContain('Manage preferences')
    expect(loadSeparator('separator-list')).toContain("['Item 1', 'Value 1']")
    expect(loadSeparator('separator-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
  })

  it('keeps every Sheet source aligned with its rendered preview', () => {
    expectCuratedFamily('sheet')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sheet', previewName: 'sheet-example' })).toContain("SheetNoCloseButton")

    const loadSheet = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'sheet',
      previewName,
    })!

    expect(loadSheet('sheet-demo')).toContain('<Input id="sheet-demo-name" value="Pedro Duarte" />')
    expect(loadSheet('sheet-demo')).toContain('<SheetClose asChild><Button variant="outline">Close</Button></SheetClose>')
    expect(loadSheet('sheet-side')).toContain("const sides = ['top', 'right', 'bottom', 'left'] as const")
    expect(loadSheet('sheet-side')).toContain('<SheetContent side={side}')
    expect(loadSheet('sheet-side')).toContain('Array.from({ length: 10 }')
    expect(loadSheet('sheet-side')).toContain('consectetur adipiscing elit. Sed do eiusmod tempor')
    expect(loadSheet('sheet-no-close-button')).toContain('<SheetContent showCloseButton={false}>')
    expect(loadSheet('sheet-rtl')).toContain('closeLabel={text().close}')
    expect(loadSheet('sheet-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadSheet('sheet-rtl')).toContain("side={text().dir === 'rtl' ? 'left' : 'right'}")
  })

  it('keeps every Drawer source aligned with its rendered preview', () => {
    expectCuratedFamily('drawer')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'drawer', previewName: 'drawer-example' })).toContain("DrawerWithSides")

    const loadDrawer = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'drawer',
      previewName,
    })!

    expect(loadDrawer('drawer-demo')).toContain('let goal = $state(350)')
    expect(loadDrawer('drawer-demo')).toContain('activity.map')
    expect(loadDrawer('drawer-scrollable-content')).toContain('<Drawer direction="right">')
    expect(loadDrawer('drawer-scrollable-content')).toContain('Array.from({ length: 10 }')
    expect(loadDrawer('drawer-sides')).toContain("const sides = ['top', 'right', 'bottom', 'left'] as const")
    expect(loadDrawer('drawer-sides')).toContain('<Drawer key={side} direction={side}>')
    expect(loadDrawer('drawer-dialog')).toContain('<div class="hidden md:block">')
    expect(loadDrawer('drawer-dialog')).toContain('<div class="md:hidden">')
    expect(loadDrawer('drawer-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadDrawer('drawer-rtl')).toContain('goal.toLocaleString(text().locale)')
  })

  it('keeps every Empty source aligned with its rendered preview', () => {
    expectCuratedFamily('empty')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'empty', previewName: 'empty-example' })).toContain("EmptyMedia")
    const loadEmpty = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'empty', previewName })!
    expect(loadEmpty('empty-demo')).toContain('No Projects Yet')
    expect(loadEmpty('empty-outline')).toContain('Cloud Storage Empty')
    expect(loadEmpty('empty-background')).toContain('No Notifications')
    expect(loadEmpty('empty-avatar')).toContain('<Avatar size="lg">')
    expect(loadEmpty('empty-avatar-group').match(/<Avatar size="lg">/g)).toHaveLength(3)
    expect(loadEmpty('empty-input-group')).toContain('aria-label="Search pages"')
    expect(loadEmpty('empty-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadEmpty('empty-rtl')).toContain("'تعرف على المزيد'")
  })

  it('keeps every Sonner source aligned with its rendered preview', () => {
    expectCuratedFamily('sonner')
    const loadSonner = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sonner', previewName })!
    expect(loadSonner('sonner-demo')).toContain("description: 'Sunday, December 03, 2023 at 9:00 AM'")
    expect(loadSonner('sonner-demo')).toContain("action: { label: 'Undo' }")
    expect(loadSonner('sonner-description')).toContain("description: 'Monday, January 3rd at 6:00pm'")
    expect(loadSonner('sonner-position')).toContain("['Bottom Right', 'bottom-right']")
    expect(loadSonner('sonner-position')).toContain("show({ title: 'Event has been created', position })")
    expect(loadSonner('sonner-types')).toContain("variant: 'promise', duration: 0")
    expect(loadSonner('sonner-types')).toContain("variant: 'success'")
    for (const previewName of previewCatalog.sonner) {
      if (previewName === 'sonner-example') {
        expect(loadSonner(previewName)).toContain('<Toaster>')
        expect(loadSonner(previewName)).toContain("toast('Event has been created'")
        continue
      }
      if (previewName === 'sonner-toaster') {
        expect(loadSonner(previewName)).toContain('<Toaster position="top-center" richColors>')
        expect(loadSonner(previewName)).toContain("toast.success('Event created'")
        continue
      }
      expect(loadSonner(previewName)).toContain('useSonner()')
      expect(loadSonner(previewName)).toContain('<SonnerViewport />')
    }
  })

  it('keeps every Tabs source aligned with its rendered preview', () => {
    expectCuratedFamily('tabs')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tabs', previewName: 'tabs-example' })).toContain("TabsVertical")
    const loadTabs = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tabs', previewName })!
    expect(loadTabs('tabs-demo')).toContain('You have 12 active projects and 3 pending tasks.')
    expect(loadTabs('tabs-demo')).toContain('<CardContent class="text-sm text-muted-foreground">')
    expect(loadTabs('tabs-line')).toContain('<TabsList variant="line">')
    expect(loadTabs('tabs-vertical')).toContain('orientation="vertical"')
    expect(loadTabs('tabs-vertical')).toContain('value="notifications"')
    expect(loadTabs('tabs-disabled')).toContain('<TabsTrigger value="settings" disabled>')
    expect(loadTabs('tabs-icons')).toContain('<AppWindowIcon size={16} />Preview')
    expect(loadTabs('tabs-icons')).toContain('<CodeIcon size={16} />Code')
    expect(loadTabs('tabs-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadTabs('tabs-rtl')).toContain('צפיות בדף עלו ב-25%')
  })

  it('keeps every Tooltip source aligned with its rendered preview', () => {
    expectCuratedFamily('tooltip')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tooltip', previewName: 'tooltip-example' })).toContain("TooltipLongContent")
    const loadTooltip = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tooltip', previewName })!
    expect(loadTooltip('tooltip-demo')).toContain('<p>Add to library</p>')
    expect(loadTooltip('tooltip-sides')).toContain("const sides = ['left', 'top', 'bottom', 'right'] as const")
    expect(loadTooltip('tooltip-sides')).toContain('<TooltipContent side={side}>')
    expect(loadTooltip('tooltip-keyboard')).toContain('Save Changes <Kbd>S</Kbd>')
    expect(loadTooltip('tooltip-disabled')).toContain('<span class="inline-block w-fit"><Button variant="outline" disabled>')
    expect(loadTooltip('tooltip-disabled')).toContain('This feature is currently unavailable')
    expect(loadTooltip('tooltip-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadTooltip('tooltip-rtl')).toContain('הוסף לספרייה')
  })

  it('keeps every Table source aligned with its rendered preview', () => {
    expectCuratedFamily('table')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'table', previewName: 'table-example' })).toContain("TableWithActions")
    const loadTable = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'table', previewName })!
    expect(loadTable('table-demo')).toContain("['INV007', 'Unpaid', 'Credit Card', '$300.00']")
    expect(loadTable('table-demo')).toContain('<TableFooter>')
    expect(loadTable('table-footer')).toContain("['INV003', 'Unpaid', 'Bank Transfer', '$350.00']")
    expect(loadTable('table-actions')).toContain("['Wireless Mouse', '$29.99']")
    expect(loadTable('table-actions')).toContain('<DropdownMenuContent align="end">')
    expect(loadTable('table-actions')).toContain('<DropdownMenuItem class="text-destructive">Delete</DropdownMenuItem>')
    expect(loadTable('table-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadTable('table-rtl')).toContain("headings: ['חשבונית', 'סטטוס', 'שיטה', 'סכום']")
  })

  it('keeps every Chart source aligned with its rendered preview', () => {
    expectCuratedFamily('chart')

    const loadChart = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'chart',
      previewName,
    })!

    expect(loadChart('chart-demo')).toContain("let series = $state<'desktop' | 'mobile'>('desktop')")
    expect(loadChart('chart-demo')).toContain('<BarSparkline data={data} showGrid showAxis showTooltip')
    for (const type of ['area', 'bar', 'line', 'pie', 'radial', 'radar']) {
      expect(loadChart('chart-example')).toContain(`<ChartPlot type="${type}"`)
    }
    expect(loadChart('chart-example-basic')).toContain('secondaryValue: 80')
    expect(loadChart('chart-example-grid')).toContain('showGrid primaryLabel="Desktop"')
    expect(loadChart('chart-example-axis')).toContain('showGrid showAxis')
    expect(loadChart('chart-example-tooltip')).toContain('showGrid showAxis showTooltip')
    expect(loadChart('chart-example-legend')).toContain('<ChartLegend items=')
    expect(loadChart('chart-tooltip').match(/<ChartTooltipContent/g)).toHaveLength(4)
    expect(loadChart('chart-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadChart('chart-rtl')).toContain('dir={text().dir} showGrid showAxis="x" showTooltip')
  })

  it('keeps every Checkbox source aligned with its rendered preview', () => {
    expectCuratedFamily('checkbox')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'checkbox', previewName: 'checkbox-example' })).toContain("Select all rows")

    const loadCheckbox = (previewName: string) => loadFictExampleSource({
      exampleRoot: repositoryExampleRoot,
      componentName: 'checkbox',
      previewName,
    })!

    expect(loadCheckbox('checkbox-demo').match(/<Checkbox(?:\s|>)/g)).toHaveLength(4)
    expect(loadCheckbox('checkbox-basic')).toContain('<Checkbox id="terms-basic" />')
    expect(loadCheckbox('checkbox-description')).toContain('defaultChecked')
    expect(loadCheckbox('checkbox-disabled')).toContain('disabled')
    expect(loadCheckbox('checkbox-invalid')).toContain('aria-invalid="true"')
    expect(loadCheckbox('checkbox-group')).toContain("['hard-disks', 'Hard disks', true]")
    expect(loadCheckbox('checkbox-table')).toContain('let selected = $state(new Set([0]))')
    expect(loadCheckbox('checkbox-table')).toContain('checked={selected.has(index)}')
    expect(loadCheckbox('checkbox-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
  })

  it('keeps every Progress source aligned with its rendered preview', () => {
    expectCuratedFamily('progress')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'progress', previewName: 'progress-example' })).toContain("FileUploadList")
    const loadProgress = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'progress', previewName })!
    expect(loadProgress('progress-demo')).toContain('<Progress value={66} max={100}')
    expect(loadProgress('progress-label')).toContain('aria-labelledby="upload-progress-label"')
    expect(loadProgress('progress-label')).toContain('id="upload-progress-label"')
    expect(loadProgress('progress-label')).toContain('<span>66%</span>')
    expect(loadProgress('progress-controlled')).toContain('let value = $state(50)')
    expect(loadProgress('progress-controlled')).toContain('onValueChange={next => { value = next[0] }}')
    expect(loadProgress('progress-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadProgress('progress-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Pagination source aligned with its rendered preview', () => {
    expectCuratedFamily('pagination')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'pagination', previewName: 'pagination-example' })).toContain("PaginationIconsOnly")
    const loadPagination = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'pagination', previewName })!
    expect(loadPagination('pagination-demo')).toContain('<PaginationLink href="#" isActive>2</PaginationLink>')
    expect(loadPagination('pagination-demo')).toContain('<PaginationEllipsis />')
    expect(loadPagination('pagination-simple')).toContain('[1, 2, 3, 4, 5].map')
    expect(loadPagination('pagination-simple')).not.toContain('PaginationPrevious')
    expect(loadPagination('pagination-icons-only')).toContain("let rows = $state('25')")
    expect(loadPagination('pagination-icons-only')).toContain('<ArrowIcon direction="previous" />')
    expect(loadPagination('pagination-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadPagination('pagination-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Hover Card source aligned with its rendered preview', () => {
    expectCuratedFamily('hover-card')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'hover-card', previewName: 'hover-card-example' })).toContain("HoverCardInDialog")
    const loadHoverCard = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'hover-card', previewName })!
    expect(loadHoverCard('hover-card-demo')).toContain('<HoverCard openDelay={10} closeDelay={100}>')
    expect(loadHoverCard('hover-card-demo')).toContain('<strong>@fictjs</strong>')
    expect(loadHoverCard('hover-card-sides')).toContain("const sides = ['left', 'top', 'bottom', 'right'] as const")
    expect(loadHoverCard('hover-card-sides')).toContain('<HoverCardContent side={side}>')
    expect(loadHoverCard('hover-card-rtl')).toContain("'inline-start', 'inline-end'")
    expect(loadHoverCard('hover-card-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadHoverCard('hover-card-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Skeleton source aligned with its rendered preview', () => {
    expectCuratedFamily('skeleton')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'skeleton', previewName: 'skeleton-example' })).toContain("Skeleton")
    const loadSkeleton = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'skeleton', previewName })!
    expect(loadSkeleton('skeleton-demo')).toContain('class="size-12 rounded-full"')
    expect(loadSkeleton('skeleton-demo')).toContain('class="h-4 w-[250px]"')
    expect(loadSkeleton('skeleton-avatar')).toContain('class="size-10 rounded-full"')
    expect(loadSkeleton('skeleton-card')).toContain('class="aspect-video w-72"')
    expect(loadSkeleton('skeleton-text').match(/<Skeleton/g)).toHaveLength(3)
    expect(loadSkeleton('skeleton-form').match(/<Skeleton/g)).toHaveLength(5)
    expect(loadSkeleton('skeleton-table')).toContain('Array.from({ length: 5 }')
    expect(loadSkeleton('skeleton-table').match(/<Skeleton/g)).toHaveLength(3)
    expect(loadSkeleton('skeleton-rtl')).toContain("let language = $state<keyof typeof directions>('ar')")
    expect(loadSkeleton('skeleton-rtl')).toContain('dir={directions[language]}')
  })

  it('keeps every Slider source aligned with its rendered preview', () => {
    expectCuratedFamily('slider')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'slider', previewName: 'slider-example' })).toContain("slider-demo-temperature")
    const loadSlider = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'slider', previewName })!
    expect(loadSlider('slider-demo')).toContain('defaultValue={[75]}')
    expect(loadSlider('slider-range')).toContain('defaultValue={[25, 50]}')
    expect(loadSlider('slider-range')).toContain('step={5}')
    expect(loadSlider('slider-multiple')).toContain('defaultValue={[10, 20, 70]}')
    expect(loadSlider('slider-vertical').match(/orientation="vertical"/g)).toHaveLength(2)
    expect(loadSlider('slider-controlled')).toContain('let values = $state([0.3, 0.7])')
    expect(loadSlider('slider-controlled')).toContain('onValueChange={next => { values = next }}')
    expect(loadSlider('slider-disabled')).toContain('<Slider disabled')
    expect(loadSlider('slider-rtl')).toContain("let language = $state<keyof typeof directions>('ar')")
    expect(loadSlider('slider-rtl')).toContain('dir={directions[language]}')
  })

  it('keeps every Toggle Group source aligned with its rendered preview', () => {
    expectCuratedFamily('toggle-group')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'toggle-group', previewName: 'toggle-group-example' })).toContain("font-{fontWeight}")
    const loadToggleGroup = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'toggle-group', previewName })!
    expect(loadToggleGroup('toggle-group-demo')).toContain('variant="outline" type="multiple"')
    expect(loadToggleGroup('toggle-group-demo')).toContain('<UnderlineIcon />')
    expect(loadToggleGroup('toggle-group-outline')).toContain('defaultValue="all"')
    expect(loadToggleGroup('toggle-group-sizes').match(/<ToggleGroup type="single"/g)).toHaveLength(2)
    expect(loadToggleGroup('toggle-group-sizes')).toContain('size="sm"')
    expect(loadToggleGroup('toggle-group-spacing')).toContain('spacing={2}')
    expect(loadToggleGroup('toggle-group-vertical')).toContain('orientation="vertical" spacing={1}')
    expect(loadToggleGroup('toggle-group-vertical')).toContain("defaultValue={['bold', 'italic']}")
    expect(loadToggleGroup('toggle-group-disabled')).toContain('<ToggleGroup disabled type="multiple">')
    expect(loadToggleGroup('toggle-group-font-weight-selector')).toContain("let fontWeight = $state<(typeof weights)[number]>('normal')")
    expect(loadToggleGroup('toggle-group-font-weight-selector')).toContain('onValueChange={value => { if (value) fontWeight = value as typeof fontWeight }}')
    expect(loadToggleGroup('toggle-group-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadToggleGroup('toggle-group-rtl')).toContain('dir={text().direction}')
  })

  it('keeps every Calendar source aligned with its rendered preview', () => {
    expectCuratedFamily('calendar')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'calendar', previewName: 'calendar-example' })).toContain("modifiersClassNames")
    const loadCalendar = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'calendar', previewName })!
    expect(loadCalendar('calendar-demo')).toContain('let date = $state(new Date())')
    expect(loadCalendar('calendar-demo')).toContain('captionLayout="dropdown"')
    expect(loadCalendar('calendar-hijri')).toContain('locale="fa-IR-u-ca-persian"')
    expect(loadCalendar('calendar-basic')).toContain('<Calendar mode="single"')
    expect(loadCalendar('calendar-range')).toContain('type CalendarDateRange')
    expect(loadCalendar('calendar-range')).toContain('numberOfMonths={2}')
    expect(loadCalendar('calendar-caption')).toContain('captionLayout="dropdown"')
    expect(loadCalendar('calendar-presets')).toContain("['In a week', 7]")
    expect(loadCalendar('calendar-presets')).toContain('focusedValue={cursor}')
    expect(loadCalendar('calendar-presets')).toContain('weeksInMonth={6}')
    expect(loadCalendar('calendar-presets')).toContain('onPress={() => selectPreset(offset)}')
    expect(loadCalendar('calendar-time')).toContain('value="10:30:00"')
    expect(loadCalendar('calendar-time')).toContain('value="12:30:00"')
    expect(loadCalendar('calendar-booked-dates')).toContain('Array.from({ length: 15 }')
    expect(loadCalendar('calendar-booked-dates')).toContain('isDateUnavailable={booked}')
    expect(loadCalendar('calendar-custom-days')).toContain('renderCell={renderDay}')
    expect(loadCalendar('calendar-custom-days')).toContain('<RangeCalendar')
    expect(loadCalendar('calendar-custom-days')).toContain("isWeekend ? '$120' : '$100'")
    expect(loadCalendar('calendar-week-numbers')).toContain('showWeekNumber')
    expect(loadCalendar('calendar-rtl')).toContain("let language = $state<keyof typeof languages>('ar')")
    expect(loadCalendar('calendar-rtl')).toContain('locale={settings().locale}')
  })

  it('keeps every Carousel source aligned with its rendered preview', () => {
    expectCuratedFamily('carousel')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'carousel', previewName: 'carousel-example' })).toContain("CarouselWithGap")
    const loadCarousel = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'carousel', previewName })!
    expect(loadCarousel('carousel-demo')).toContain('Array.from({ length: 5 }')
    expect(loadCarousel('carousel-demo')).toContain('<CardContent class="flex aspect-square')
    expect(loadCarousel('carousel-size')).toContain('class="basis-1/2 lg:basis-1/3"')
    expect(loadCarousel('carousel-spacing')).toContain('class="-ml-1 gap-0"')
    expect(loadCarousel('carousel-spacing')).toContain('class="basis-1/2 pl-1 lg:basis-1/3"')
    expect(loadCarousel('carousel-orientation')).toContain('orientation="vertical"')
    expect(loadCarousel('carousel-orientation')).toContain('<CarouselPrevious />')
    expect(loadCarousel('carousel-api')).toContain('type CarouselApi')
    expect(loadCarousel('carousel-api')).toContain("next.on('select', selected =>")
    expect(loadCarousel('carousel-api')).toContain('Slide {current} of {count}')
    expect(loadCarousel('carousel-plugin')).toContain('autoplayMs={2000} stopOnInteraction')
    expect(loadCarousel('carousel-rtl')).toContain("let language = $state<keyof typeof languages>('ar')")
    expect(loadCarousel('carousel-rtl')).toContain('opts={{ direction: settings().dir }}')
  })

  it('keeps every Combobox source aligned with its rendered preview', () => {
    expectCuratedFamily('combobox')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'combobox', previewName: 'combobox-example' })).toContain("ComboboxList<TimezoneGroup>")
    const loadCombobox = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'combobox', previewName })!
    for (const previewName of ['combobox-demo', 'combobox-basic']) expect(loadCombobox(previewName)).toContain("['Next.js', 'SvelteKit', 'Nuxt.js', 'Remix', 'Astro']")
    expect(loadCombobox('combobox-multiple')).toContain("multiple autoHighlight defaultValue={['Next.js']}")
    expect(loadCombobox('combobox-multiple')).toContain('<ComboboxChip key={value} value={value}>')
    expect(loadCombobox('combobox-clear')).toContain('showClear')
    expect(loadCombobox('combobox-groups')).toContain('<ComboboxLabel>{group}</ComboboxLabel>')
    expect(loadCombobox('combobox-groups')).toContain('<ComboboxSeparator />')
    expect(loadCombobox('combobox-groups')).toContain("'(GMT-3) São Paulo'")
    expect(loadCombobox('combobox-custom')).toContain('<ItemDescription>{description}</ItemDescription>')
    expect(loadCombobox('combobox-custom')).toContain("'south-korea', 'South Korea', 'Asia (kr)'")
    expect(loadCombobox('combobox-invalid')).toContain('aria-invalid="true"')
    expect(loadCombobox('combobox-disabled')).toContain('disabled />')
    expect(loadCombobox('combobox-auto-highlight')).toContain('<Combobox autoHighlight>')
    expect(loadCombobox('combobox-popup')).toContain('<ComboboxTrigger aria-label="Country" class="w-64">')
    expect(loadCombobox('combobox-popup')).toContain('aria-label="Search countries"')
    expect(loadCombobox('combobox-popup')).toContain("['new-zealand', 'New Zealand']")
    expect(loadCombobox('combobox-input-group')).toContain('<GlobeIcon />')
    expect(loadCombobox('combobox-input-group')).toContain('crossOffset={-28}')
    expect(loadCombobox('combobox-input-group')).toContain("'(GMT-5) Toronto'")
    expect(loadCombobox('combobox-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadCombobox('combobox-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Input OTP source aligned with its rendered preview', () => {
    expectCuratedFamily('input-otp')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'input-otp', previewName: 'input-otp-example' })).toContain("InputOTPInvalid")
    const loadInputOtp = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'input-otp', previewName })!
    expect(loadInputOtp('input-otp-demo')).toContain('defaultValue="123456" maxLength={6}')
    expect(loadInputOtp('input-otp-pattern')).toContain('pattern={/^[0-9]$/}')
    expect(loadInputOtp('input-otp-separator').match(/<InputOTPSeparator \/>/g)).toHaveLength(2)
    expect(loadInputOtp('input-otp-disabled')).toContain('<InputOTP disabled defaultValue="123456"')
    expect(loadInputOtp('input-otp-controlled')).toContain("let value = $state('')")
    expect(loadInputOtp('input-otp-controlled')).toContain('value={value} onValueChange=')
    expect(loadInputOtp('input-otp-invalid').match(/aria-invalid="true"/g)).toHaveLength(4)
    expect(loadInputOtp('input-otp-four-digits')).toContain('maxLength={4}')
    expect(loadInputOtp('input-otp-alphanumeric')).toContain('pattern={/^[a-zA-Z0-9]$/}')
    expect(loadInputOtp('input-otp-form')).toContain('<CardTitle>Verify your login</CardTitle>')
    expect(loadInputOtp('input-otp-form')).toContain('sent to your email address:')
    expect(loadInputOtp('input-otp-form')).toContain('<InputOTP required value={code}')
    expect(loadInputOtp('input-otp-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadInputOtp('input-otp-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Toggle source aligned with its rendered preview', () => {
    expectCuratedFamily('toggle')
    const loadToggle = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'toggle', previewName })!
    expect(loadToggle('toggle-demo')).toContain('<BookmarkIcon class="group-aria-pressed/toggle:fill-foreground" />')
    expect(loadToggle('toggle-outline').match(/variant="outline"/g)).toHaveLength(2)
    expect(loadToggle('toggle-text')).toContain('<ItalicIcon />Italic')
    expect(loadToggle('toggle-sizes')).toContain('size="sm"')
    expect(loadToggle('toggle-sizes')).toContain('size="lg"')
    expect(loadToggle('toggle-disabled').match(/disabled/g)).toHaveLength(4)
    expect(loadToggle('toggle-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadToggle('toggle-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Textarea source aligned with its rendered preview', () => {
    expectCuratedFamily('textarea')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'textarea', previewName: 'textarea-example' })).toContain("Textarea")
    const loadTextarea = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'textarea', previewName })!
    expect(loadTextarea('textarea-demo')).toContain('placeholder="Type your message here."')
    expect(loadTextarea('textarea-field')).toContain('<Label for="message">Message</Label>')
    expect(loadTextarea('textarea-field')).toContain('Enter your message below.')
    expect(loadTextarea('textarea-disabled')).toContain('disabled placeholder="Type your message here."')
    expect(loadTextarea('textarea-invalid')).toContain('aria-invalid="true"')
    expect(loadTextarea('textarea-invalid')).toContain('Please enter a valid message.')
    expect(loadTextarea('textarea-button')).toContain('<Button>Send message</Button>')
    expect(loadTextarea('textarea-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadTextarea('textarea-rtl')).toContain('placeholder={text().placeholder}')
  })

  it('keeps every Switch source aligned with its rendered preview', () => {
    expectCuratedFamily('switch')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'switch', previewName: 'switch-example' })).toContain("Switch")
    const loadSwitch = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'switch', previewName })!
    expect(loadSwitch('switch-demo')).toContain('<Switch id="airplane-mode" /> Airplane Mode')
    expect(loadSwitch('switch-description')).toContain('Focus is shared across devices, and turns off when you leave the app.')
    expect(loadSwitch('switch-choice-card')).toContain('<Switch id="switch-notifications" defaultChecked />')
    expect(loadSwitch('switch-disabled')).toContain('<Switch id="switch-disabled-unchecked" disabled />')
    expect(loadSwitch('switch-invalid')).toContain('aria-invalid="true"')
    expect(loadSwitch('switch-sizes')).toContain('size="sm"')
    expect(loadSwitch('switch-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadSwitch('switch-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Native Select source aligned with its rendered preview', () => {
    expectCuratedFamily('native-select')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'native-select', previewName: 'native-select-example' })).toContain("NativeSelect")
    const loadNativeSelect = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'native-select', previewName })!
    expect(loadNativeSelect('native-select-demo')).toContain('Select status')
    expect(loadNativeSelect('native-select-groups')).toContain('<NativeSelectOptGroup label="Operations">')
    expect(loadNativeSelect('native-select-disabled')).toContain('<NativeSelect aria-label="Fruit" disabled>')
    expect(loadNativeSelect('native-select-invalid')).toContain('aria-invalid="true"')
    expect(loadNativeSelect('native-select-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadNativeSelect('native-select-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Radio Group source aligned with its rendered preview', () => {
    expectCuratedFamily('radio-group')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'radio-group', previewName: 'radio-group-example' })).toContain("RadioGroup")
    const loadRadioGroup = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'radio-group', previewName })!
    expect(loadRadioGroup('radio-group-demo')).toContain('defaultValue="comfortable"')
    expect(loadRadioGroup('radio-group-description')).toContain('Minimal spacing for dense layouts.')
    expect(loadRadioGroup('radio-group-choice-card')).toContain("['enterprise', 'Enterprise', 'For large teams and enterprises.']")
    expect(loadRadioGroup('radio-group-fieldset')).toContain('Lifetime ($299.99)')
    expect(loadRadioGroup('radio-group-disabled')).toContain('<RadioGroupItem value="option1" disabled />')
    expect(loadRadioGroup('radio-group-invalid')).toContain('aria-invalid="true"')
    expect(loadRadioGroup('radio-group-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadRadioGroup('radio-group-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Select source aligned with its rendered preview', () => {
    expectCuratedFamily('select')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'select', previewName: 'select-example' })).toContain("Chart Type")
    const loadSelect = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'select', previewName })!
    expect(loadSelect('select-demo')).toContain('<SelectValue placeholder="Select a fruit" />')
    expect(loadSelect('select-align-item')).toContain("position={aligned ? 'item-aligned' : 'popper'}")
    expect(loadSelect('select-groups')).toContain('<SelectLabel>Vegetables</SelectLabel>')
    expect(loadSelect('select-groups')).toContain("'Grapes', 'Pineapple'")
    expect(loadSelect('select-scrollable')).toContain("'South America': ['Argentina Time', 'Bolivia Time', 'Brasilia Time', 'Chile Standard Time']")
    expect(loadSelect('select-disabled')).toContain('<Select disabled>')
    expect(loadSelect('select-invalid')).toContain('aria-invalid="true"')
    expect(loadSelect('select-invalid')).toContain("'Grapes', 'Pineapple'")
    expect(loadSelect('select-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadSelect('select-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Popover source aligned with its rendered preview', () => {
    expectCuratedFamily('popover')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'popover', previewName: 'popover-example' })).toContain("PopoverInDialog")
    const loadPopover = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'popover', previewName })!
    expect(loadPopover('popover-demo')).toContain("['max-height', 'Max. height', 'none']")
    expect(loadPopover('popover-basic')).toContain('<PopoverContent align="start">')
    expect(loadPopover('popover-alignments')).toContain("(['start', 'center', 'end'] as const).map")
    expect(loadPopover('popover-form')).toContain('<Input id="height" defaultValue="25px" />')
    expect(loadPopover('popover-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadPopover('popover-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Navigation Menu source aligned with its rendered preview', () => {
    expectCuratedFamily('navigation-menu')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'navigation-menu', previewName: 'navigation-menu-example' })).toContain("viewport={false}")
    const loadNavigationMenu = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'navigation-menu', previewName })!
    expect(loadNavigationMenu('navigation-menu-demo')).toContain('A popup that displays information related to an element when the element receives keyboard focus')
    expect(loadNavigationMenu('navigation-menu-demo')).toContain('<NavigationMenuTrigger>Getting started</NavigationMenuTrigger>')
    expect(loadNavigationMenu('navigation-menu-demo')).toContain('typically displayed as a progress bar.')
    expect(loadNavigationMenu('navigation-menu-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadNavigationMenu('navigation-menu-rtl')).toContain('dir={text().dir}')
    expect(loadNavigationMenu('navigation-menu-rtl')).toMatch(/'טולטיפ',\s*'חלון קופץ/)
  })

  it('keeps every Input source aligned with its rendered preview', () => {
    expectCuratedFamily('input')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'input', previewName: 'input-example' })).toContain("InputWithNativeSelect")
    const loadInput = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'input', previewName })!
    expect(loadInput('input-demo')).toContain('type="password" placeholder="sk-..."')
    expect(loadInput('input-fieldgroup')).toContain('<Button type="reset" variant="outline">')
    expect(loadInput('input-disabled')).toContain('disabled')
    expect(loadInput('input-invalid')).toContain('aria-invalid')
    expect(loadInput('input-file')).toContain('type="file"')
    expect(loadInput('input-required')).toContain('required')
    expect(loadInput('input-badge')).toContain('<Badge variant="secondary"')
    expect(loadInput('input-input-group')).toContain('<InputGroupAddon>https://</InputGroupAddon>')
    expect(loadInput('input-button-group')).toContain('<ButtonGroup>')
    expect(loadInput('input-form')).toContain('<SelectItem value="ca">Canada</SelectItem>')
    expect(loadInput('input-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadInput('input-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Input Group source aligned with its rendered preview', () => {
    expectCuratedFamily('input-group')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'input-group', previewName: 'input-group-example' })).toContain("navigator.clipboard.writeText")
    const loadInputGroup = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'input-group', previewName })!
    expect(loadInputGroup('input-group-demo')).toContain('12 results')
    expect(loadInputGroup('input-group-inline-end')).toContain('type="password"')
    expect(loadInputGroup('input-group-block-start')).toContain('align="block-start"')
    expect(loadInputGroup('input-group-block-end')).toContain('align="block-end"')
    expect(loadInputGroup('input-group-text')).toContain('120 characters left')
    expect(loadInputGroup('input-group-button')).toContain('await clipboard.copy(address)')
    expect(extractFictPackageDependencies(loadInputGroup('input-group-button'))).toContain('@fictjs/hooks@0.32.0')
    expect(loadInputGroup('input-group-button')).toContain('Your connection is not secure.')
    expect(loadInputGroup('input-group-kbd')).toContain('⌘K')
    expect(loadInputGroup('input-group-spinner')).toContain('<Spinner')
    expect(loadInputGroup('input-group-textarea')).toContain('script.js')
    expect(loadInputGroup('input-group-custom')).toContain('placeholder="Autoresize textarea..."')
    expect(loadInputGroup('input-group-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadInputGroup('input-group-rtl')).toContain("savingStatus: 'جاري الحفظ...'")
  })

  it('keeps every Button Group source aligned with its rendered preview', () => {
    expectCuratedFamily('button-group')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'button-group', previewName: 'button-group-example' })).toContain("ButtonGroupNested")
    const loadButtonGroup = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'button-group', previewName })!
    expect(loadButtonGroup('button-group-nested')).toContain('<TooltipProvider>')
    expect(loadButtonGroup('button-group-nested')).toContain('<InputGroupButton aria-label="Voice Mode">')
    expect(loadButtonGroup('button-group-orientation')).toContain('orientation="vertical"')
    expect(loadButtonGroup('button-group-size')).toContain('size="lg"')
    expect(loadButtonGroup('button-group-separator')).toContain('<ButtonGroupSeparator />')
    expect(loadButtonGroup('button-group-split')).toContain('<ButtonGroupSeparator />')
    expect(loadButtonGroup('button-group-input')).toContain('placeholder="Search..."')
    expect(loadButtonGroup('button-group-input-group')).toContain('let voiceEnabled = $state(false)')
    expect(loadButtonGroup('button-group-select')).toContain("let currency = $state('$')")
    expect(loadButtonGroup('button-group-popover')).toContain('<PopoverContent')
    expect(loadButtonGroup('button-group-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadButtonGroup('button-group-rtl')).toContain('وضع علامة كمقروء')
    expect(loadButtonGroup('button-group-rtl')).toContain('<DropdownMenuItem variant="destructive"><Trash2Icon />{t.trash}</DropdownMenuItem>')
  })

  it('keeps every Context Menu source aligned with its rendered preview', () => {
    expectCuratedFamily('context-menu')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'context-menu', previewName: 'context-menu-example' })).toContain("setShowDeveloperTools")
    const loadContextMenu = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'context-menu', previewName })!
    expect(loadContextMenu('context-menu-demo')).toContain('<ContextMenuCheckboxItem')
    expect(loadContextMenu('context-menu-submenu')).toContain('<ContextMenuSub>')
    expect(loadContextMenu('context-menu-shortcuts')).toContain('<ContextMenuShortcut>')
    expect(loadContextMenu('context-menu-groups')).toContain('<ContextMenuGroup>')
    expect(loadContextMenu('context-menu-radio')).toContain("let person = $state('pedro')")
    expect(loadContextMenu('context-menu-destructive')).toContain('variant="destructive"')
    expect(loadContextMenu('context-menu-sides')).toContain('side="right"')
    expect(loadContextMenu('context-menu-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadContextMenu('context-menu-rtl')).toContain('checked={bookmarks}')
    expect(loadContextMenu('context-menu-rtl')).toContain('<ContextMenuRadioItem value="colm">Colm Tuite</ContextMenuRadioItem>')
  })

  it('keeps every Dropdown Menu source aligned with its rendered preview', () => {
    expectCuratedFamily('dropdown-menu')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'dropdown-menu', previewName: 'dropdown-menu-example' })).toContain("setNotifications")
    const loadDropdownMenu = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'dropdown-menu', previewName })!
    expect(loadDropdownMenu('dropdown-menu-demo')).toContain('<DropdownMenuShortcut>')
    expect(loadDropdownMenu('dropdown-menu-submenu')).toContain('<DropdownMenuSub>')
    expect(loadDropdownMenu('dropdown-menu-checkboxes')).toContain('let panel = $state(false)')
    expect(loadDropdownMenu('dropdown-menu-radio-group')).toContain("let position = $state('bottom')")
    expect(loadDropdownMenu('dropdown-menu-checkboxes-icons')).toContain('Notification Preferences')
    expect(loadDropdownMenu('dropdown-menu-checkboxes-icons')).toContain('Push notifications')
    expect(loadDropdownMenu('dropdown-menu-radio-icons')).toContain('Select Payment Method')
    expect(loadDropdownMenu('dropdown-menu-radio-icons')).toContain('Bank Transfer')
    expect(loadDropdownMenu('dropdown-menu-destructive')).toContain('variant="destructive"')
    expect(loadDropdownMenu('dropdown-menu-avatar')).toContain('/avatars/shadcn.jpg')
    expect(loadDropdownMenu('dropdown-menu-complex')).toContain('Sign Out')
    expect(loadDropdownMenu('dropdown-menu-complex')).toContain('Recent Projects')
    expect(loadDropdownMenu('dropdown-menu-complex')).toContain('Notification Types')
    expect(loadDropdownMenu('dropdown-menu-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadDropdownMenu('dropdown-menu-rtl')).toContain("let visibility = $state({ status: true, activity: false, panel: false })")
    expect(loadDropdownMenu('dropdown-menu-rtl')).toContain("webhook: 'خطاف ويب'")
  })

  it('keeps every Date Picker source aligned with its rendered preview', () => {
    expectCuratedFamily('date-input')
    const editable = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'date-input', previewName: 'date-input-demo' })
    expect(editable).toContain('defaultValue="Next Friday"')
    expectCuratedFamily('time-picker')
    const timePicker = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'time-picker', previewName: 'time-picker-demo' })
    expect(timePicker).toContain('precision="second" value={time} onValueChange=')
    expectCuratedFamily('date-picker')
    const loadDatePicker = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'date-picker', previewName })!
    expect(loadDatePicker('date-picker-demo')).toContain("let date = $state<Date | null>(null)")
    expect(loadDatePicker('date-picker-composed')).toContain('<DateRangePicker name="arrival" endName="departure"')
    expect(loadDatePicker('date-picker-range')).toContain('mode="range"')
    expect(loadDatePicker('date-picker-range')).toContain('numberOfMonths={2}')
    expect(loadDatePicker('date-picker-dob')).toContain('captionLayout="dropdown"')
    expect(loadDatePicker('date-picker-input')).toContain("let value = $state('June 01, 2025')")
    expect(loadDatePicker('date-picker-time')).toContain('defaultValue="10:30:00"')
    expect(loadDatePicker('date-picker-natural-language')).toContain("let value = $state('In 2 days')")
    expect(loadDatePicker('date-picker-natural-language')).toContain('parseDateInput(value)')
    expect(loadDatePicker('date-picker-input')).toContain('onValueChange={next => { value = next }}')
    expect(loadDatePicker('date-picker-time')).toContain('<TimePicker')
    expect(loadDatePicker('date-picker-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
  })

  it('keeps Direction mapped to the localized Card source', () => {
    expectCuratedFamily('direction')
    const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'direction', previewName: 'card-rtl' })!
    expect(source).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(source).toContain('dir={direction()}')
  })

  it('keeps the Form source aligned with its rendered preview', () => {
    expectCuratedFamily('form')
    const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form', previewName: 'form-demo' })!
    expect(source).toContain('<FormField name="username">')
    expect(source).toContain('<FormControl name="username" placeholder="fict-user" />')
    expect(source).toContain('This is your public display name.')
    expect(source).toContain('<FormMessage />')
  })

  it('keeps the Range Calendar source aligned with its rendered preview', () => {
    expectCuratedFamily('range-calendar')
    const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'range-calendar', previewName: 'range-calendar-demo' })!
    expect(source).toContain('<RangeCalendar')
    expect(source).toContain('startMonth={new Date(2026, 7, 1)}')
    expect(source).toContain('endMonth={new Date(2026, 8, 1)}')
  })

  it('keeps the Toast source aligned with its rendered preview', () => {
    expectCuratedFamily('toast')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'toast', previewName: 'toast-example' })).toContain("toast.promise(")
    const queue = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'toast', previewName: 'toast-queue' })
    expect(queue).toContain('toast.promise(')
    expect(queue).toContain("toast.info('Changes reverted')")
    const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'toast', previewName: 'toast-demo' })!
    expect(source).toContain('<ToastTitle>Event created</ToastTitle>')
    expect(source).toContain('Sunday, August 29 at 9:00 AM')
    expect(source).toContain('<ToastAction altText="Undo">Undo</ToastAction>')
  })

  it('keeps every Resizable source aligned with its rendered preview', () => {
    expectCuratedFamily('resizable')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'resizable', previewName: 'resizable-example' })).toContain("ResizableControlled")
    const loadResizable = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'resizable', previewName })!
    expect(loadResizable('resizable-demo')).toContain('<strong>Three</strong>')
    expect(loadResizable('resizable-demo')).toContain('<ResizablePanelGroup direction="vertical">')
    expect(loadResizable('resizable-vertical')).toContain('<strong>Header</strong>')
    expect(loadResizable('resizable-vertical')).toContain('<ResizableHandle />')
    expect(loadResizable('resizable-handle')).toContain('<strong>Sidebar</strong>')
    expect(loadResizable('resizable-handle')).toContain('<ResizableHandle withHandle />')
    expect(loadResizable('resizable-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadResizable('resizable-rtl')).toContain('dir={text().dir}')
  })

  it('keeps every Scroll Area source aligned with its rendered preview', () => {
    expectCuratedFamily('scroll-area')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'scroll-area', previewName: 'scroll-area-example' })).toContain("ScrollAreaHorizontal")
    const loadScrollArea = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'scroll-area', previewName })!
    expect(loadScrollArea('scroll-area-demo')).toContain('v1.2.0-beta.${50 - index}')
    expect(loadScrollArea('scroll-area-demo')).toContain('>Tags</h4>')
    expect(loadScrollArea('scroll-area-horizontal-demo')).toContain("artist: 'Ornella Binni'")
    expect(loadScrollArea('scroll-area-horizontal-demo')).toContain('<ScrollBar orientation="horizontal" />')
    expect(loadScrollArea('scroll-area-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadScrollArea('scroll-area-rtl')).toContain("he: { dir: 'rtl', tags: 'תגיות' }")
  })

  it('keeps every Data Table source aligned with its rendered preview', () => {
    expectCuratedFamily('data-table')
    const loadDataTable = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'data-table', previewName })!
    const demo = loadDataTable('data-table-demo')
    expect(demo).toContain('email.setFilterValue(event.currentTarget.value)')
    expect(demo).toContain('table.getFilteredSelectedRowModel().rows.length')
    expect(demo).toContain('table.toggleAllPageRowsSelected(value === true)')
    expect(demo).toContain('DropdownMenuCheckboxItem')
    expect(demo).toContain('Copy payment ID')
    expect(demo).toContain("email: 'ken99@example.com'")
    const rtl = loadDataTable('data-table-rtl')
    expect(rtl).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(rtl).toContain("filter: 'סנן אימיילים...'")
    expect(rtl).toContain('dir={t().dir}')
    expect(rtl).toContain('table.getFilteredSelectedRowModel().rows.length')
    expect(rtl).toContain('<DropdownMenuLabel>{props.text.actions}</DropdownMenuLabel>')
    expect(rtl).toContain("details: 'צפה בפרטי תשלום'")
  })

  it('keeps the Sidebar source aligned with its rendered preview', () => {
    expectCuratedFamily('sidebar')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-example' })).toContain("SidebarInput")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-floating-example' })).toContain("variant=\"floating\"")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-icon-example' })).toContain("collapsible=\"icon\"")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-inset-example' })).toContain("variant=\"inset\"")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-rtl' })).toContain("DirectionProvider dir={dir()}")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-rsc' })).toContain("$async(context => loadProjects(context.signal))")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-menu' })).toContain("SidebarMenuButton")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-menu-action' })).toContain("SidebarMenuAction")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-menu-badge' })).toContain("SidebarMenuBadge")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-menu-sub' })).toContain("SidebarMenuSubButton")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-menu-collapsible' })).toContain("CollapsibleTrigger asChild")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-group' })).toContain("Projects")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-group-action' })).toContain("toast.success")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-group-collapsible' })).toContain("SidebarGroupLabel asChild")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-controlled' })).toContain("onOpenChange={setOpen}")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-header' })).toContain("Change workspace")
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-footer' })).toContain("Account menu")
    const responsive = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-responsive' })
    expect(responsive).toContain('<SidebarTrigger />')
    expect(responsive).toContain('collapsible="icon"')
    const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sidebar', previewName: 'sidebar-demo' })!
    expect(source).toContain("let collapsed = $state(false)")
    expect(source).toContain("items: ['Genesis', 'Explorer', 'Quantum']")
    expect(source).toContain('<SidebarProvider')
    expect(source).toContain('Acme Inc')
    expect(source).toContain('<SidebarTrigger />')
    expect(source).toContain('<SidebarMenuSubButton asChild isActive={active === item}>')
    expect(source).toContain('More actions for ')
    expect(source).not.toContain('href="#"')
  })

  it('keeps every Typography source aligned with its rendered preview', () => {
    expectCuratedFamily('typography')
    const loadTypography = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'typography', previewName })!
    const markers: Record<string, string> = {
      'typography-demo': 'Taxing Laughter: The Joke Tax Chronicles',
      'typography-h1': 'text-4xl font-extrabold',
      'typography-h2': 'The People of the Kingdom',
      'typography-h3': 'The Joke Tax',
      'typography-h4': 'People stopped telling jokes',
      'typography-p': 'repealed the joke tax',
      'typography-blockquote': '<blockquote',
      'typography-table': "King&apos;s Treasury",
      'typography-list': '1st level of puns: 5 gold coins',
      'typography-inline-code': '@fictjs/radix-ui',
      'typography-lead': 'expects a response',
      'typography-large': 'Are you absolutely sure?',
      'typography-small': 'Email address',
      'typography-muted': 'Enter your email address.',
      'typography-rtl': "let language = $state<keyof typeof translations>('ar')",
    }
    for (const previewName of previewCatalog.typography) {
      const source = loadTypography(previewName)
      expect(source, previewName).toContain(markers[previewName])
      expect(source, previewName).not.toContain('Semantic typography rendered by Fict.')
    }
    expect(loadTypography('typography-rtl')).toContain('מיסוי הצחוק: כרוניקות מס הבדיחה')
  })

  it('keeps every Command source aligned with its rendered preview', () => {
    expectCuratedFamily('command')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'command', previewName: 'command-example' })).toContain("CommandWithGroups")
    const loadCommand = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'command', previewName })!
    expect(loadCommand('command-demo')).toContain('<CommandItem value="calculator" disabled>')
    expect(loadCommand('command-basic')).toContain('<CommandTrigger class="rounded-md border px-4 py-2">Open Menu</CommandTrigger>')
    expect(loadCommand('command-shortcuts')).toContain('<CommandShortcut>⌘P</CommandShortcut>')
    expect(loadCommand('command-groups')).toContain('<CommandSeparator />')
    expect(loadCommand('command-scrollable').match(/<CommandItem value=/g)).toHaveLength(23)
    expect(loadCommand('command-scrollable')).toContain('<CommandShortcut>⇧⌘N</CommandShortcut>')
    expect(loadCommand('command-scrollable')).toContain('<CommandList class="max-h-72">')
    expect(loadCommand('command-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadCommand('command-rtl')).toContain('הקלד פקודה או חפש...')
  })

  it('keeps every Field source aligned with its rendered preview', () => {
    expectCuratedFamily('field')
    const loadField = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'field', previewName })!
    const markers: Record<string, string> = {
      'field-errors': '<FieldError errors={[...errors, errors[0]]} />',
      'field-demo': '<FieldLegend>Payment Method</FieldLegend>',
      'field-input': 'Choose a unique username for your account.',
      'field-textarea': 'Your feedback helps us improve...',
      'field-select': "const departments = ['Engineering'",
      'field-slider': 'let value = $state([200, 800])',
      'field-fieldset': '<FieldLegend>Address Information</FieldLegend>',
      'field-checkbox': "const desktopItems = ['Hard disks'",
      'field-radio': "['yearly', 'Yearly ($99.99/year)']",
      'field-switch': 'Multi-factor authentication',
      'field-choice-card': 'Run GPU workloads on a K8s cluster.',
      'field-example': 'SliderFields',
      'field-group': 'Get notified when ChatGPT responds',
      'field-rtl': "let language = $state<keyof typeof translations>('ar')",
      'field-responsive': 'orientation="responsive"',
    }
    for (const previewName of previewCatalog.field) {
      const source = loadField(previewName)
      expect(source, previewName).toContain(markers[previewName])
      expect(source, previewName).not.toContain('Fict field composition.')
    }
    expect(loadField('field-demo')).toContain('Enter your 16-digit card number')
    expect(loadField('field-demo')).toContain("'11', '12'")
    expect(loadField('field-checkbox')).toContain('You can access them from other devices.')
    expect(loadField('field-rtl')).toContain('אמצעי תשלום')
    expect(loadField('field-rtl')).toContain('أدخل رقم البطاقة المكون من 16 رقمًا')
    expect(loadField('field-rtl')).toContain('<FieldLabel for="cvv-rtl">CVV</FieldLabel>')
  })

  it('keeps every Item source aligned with its rendered preview', () => {
    expectCuratedFamily('item')
    const loadItem = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'item', previewName })!
    const markers: Record<string, string> = {
      'item-demo': 'Your profile has been verified.',
      'file-upload-list': '<Progress value={file.percent}',
      'item-variant': "['muted', 'Muted Variant'",
      'item-size': "['xs', 'Extra Small Size'",
      'item-icon': 'New login detected from unknown device.',
      'item-avatar': 'https://github.com/evilrabbit.png',
      'item-image': "['Midnight City Lights', 'Electric Nights'",
      'item-group': "['shadcn', 'shadcn@vercel.com']",
      'item-header': "['v0-1.5-sm', 'Everyday tasks and UI generation.'",
      'muted-item-group': 'item in muted group.',
      'outline-item-group': '<InboxIcon />',
      'item-example': 'ItemWithDrawer',
      'item-link': 'rel="noopener noreferrer"',
      'item-dropdown': '<DropdownMenuContent align="end" class="w-48">',
      'item-rtl': "let language = $state<keyof typeof translations>('ar')",
    }
    for (const previewName of previewCatalog.item) {
      const source = loadItem(previewName)
      expect(source, previewName).toContain(markers[previewName])
      expect(source, previewName).not.toContain('A composable Fict list item.')
    }
    expect(loadItem('item-rtl')).toContain('פריט בסיסי')
  })

  it('keeps every Menubar source aligned with its rendered preview', () => {
    expectCuratedFamily('menubar')
    expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'menubar', previewName: 'menubar-example' })).toContain("setShowBookmarks")
    const loadMenubar = (previewName: string) => loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'menubar', previewName })!
    expect(loadMenubar('menubar-demo')).toContain('checked={urls}')
    expect(loadMenubar('menubar-demo')).toContain('<MenubarItem>Search the web</MenubarItem>')
    expect(loadMenubar('menubar-demo')).toContain('<MenubarItem inset>Hide Sidebar</MenubarItem>')
    expect(loadMenubar('menubar-checkbox')).toContain('Always Show Bookmarks Bar')
    expect(loadMenubar('menubar-radio')).toContain("let user = $state('benoit')")
    expect(loadMenubar('menubar-submenu')).toContain('<MenubarSubTrigger>Share</MenubarSubTrigger>')
    expect(loadMenubar('menubar-icons')).toContain('<MenubarItem variant="destructive">')
    expect(loadMenubar('menubar-rtl')).toContain("let language = $state<keyof typeof translations>('ar')")
    expect(loadMenubar('menubar-rtl')).toContain('כרטיסייה חדשה')
    expect(loadMenubar('menubar-rtl')).toContain("searchWeb: 'البحث على الويب'")
    expect(loadMenubar('menubar-rtl')).toContain('checked={urls}')
  })

  it.each([
    ['React import', "import { useState } from 'react'\nexport default function Demo() { return null }"],
    ['React className attribute', 'export default function Demo() { return <div className="x" /> }'],
    ['React hook', 'export default function Demo() { const value = useState(0); return value }'],
    ['Next.js import', "import Link from 'next/link'\nexport default function Demo() { return <Link /> }"],
    ['React-only package import', "import { AreaChart } from 'recharts'\nexport default function Demo() { return <AreaChart /> }"],
    ['upstream website import', "import { Button } from '@/examples/radix/ui/button'\nexport default function Demo() { return <Button /> }"],
    ['website-internal component import', "import { LanguageSelector } from '@/components/language-selector'\nexport default function Demo() { return <LanguageSelector /> }"],
    ['non-registry package import', "import { toast } from 'sonner'\nexport default function Demo() { return null }"],
  ])('rejects %s', (_label, source) => {
    expect(() => validateFictExampleSource(source)).toThrow(/must use Fict syntax/)
  })

  it('rejects imports that do not exist in the Fict registry', () => {
    const registryExports = new Map([['button', new Set(['Button'])]])
    expect(() => validateFictRegistryImports(
      "import { ButtonGroup } from '@/components/ui/button'\nexport default function Demo() { return null }",
      registryExports,
    )).toThrow('button.ButtonGroup')
  })
})

it('uses the shimmer building blocks in the live examples', () => {
  expectCuratedFamily('shimmer')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'shimmer', previewName: 'shimmer-once' })).toContain("shimmer-once")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'shimmer', previewName: 'shimmer-angle' })).toContain("shimmer-angle-45")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'shimmer', previewName: 'shimmer-marker' })).toContain("<MarkerIcon>")
})

it('uses the scroll-fade building blocks in the live examples', () => {
  expectCuratedFamily('scroll-fade')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'scroll-fade', previewName: 'scroll-fade-edge' })).toContain("scroll-fade-e")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'scroll-fade', previewName: 'scroll-fade-rtl' })).toContain('dir={dir()}')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'scroll-fade', previewName: 'scroll-fade-size' })).toContain("scroll-fade-24")
})

it('uses the form-tanstack building blocks in the live examples', () => {
  expectCuratedFamily('form-tanstack')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-tanstack', previewName: 'form-tanstack-demo' })).toContain("z.object(")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-tanstack', previewName: 'form-tanstack-array' })).toContain("form.setValue('emails'")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-tanstack', previewName: 'form-tanstack-complex' })).toContain("billingPeriod")
})

it('uses the form-formisch building blocks in the live examples', () => {
  expectCuratedFamily('form-formisch')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-formisch', previewName: 'form-formisch-demo' })).toContain("const schema = object(")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-formisch', previewName: 'form-formisch-array' })).toContain("form.setValue('emails'")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-formisch', previewName: 'form-formisch-complex' })).toContain("billingPeriod")
})

it('uses the form-rhf building blocks in the live examples', () => {
  expectCuratedFamily('form-rhf')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-rhf', previewName: 'form-rhf-demo' })).toContain("control={form.control('title')}")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-rhf', previewName: 'form-rhf-password' })).toContain("<Progress")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-rhf', previewName: 'form-rhf-array' })).toContain("<FormField class=\"grow\"")
})

it('uses the form-next building blocks in the live examples', () => {
  expectCuratedFamily('form-next')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-next', previewName: 'form-next-demo' })).toContain("schema.safeParseAsync")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'form-next', previewName: 'form-next-complex' })).toContain("data.getAll('addons')")
})

it('uses the markdown building blocks in the live examples', () => {
  expectCuratedFamily('markdown')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'markdown', previewName: 'markdown-demo' })).toContain("<Markdown")
})

it('uses the ai-sdk-helper building blocks in the live examples', () => {
  expectCuratedFamily('ai-sdk-helper')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'ai-sdk-helper', previewName: 'ai-sdk-helper-demo' })).toContain("@shadcn/helpers/ai-sdk")
})

it('uses the tanstack-ai-helper building blocks in the live examples', () => {
  expectCuratedFamily('tanstack-ai-helper')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tanstack-ai-helper', previewName: 'tanstack-ai-helper-demo' })).toContain("@/lib/hooks/create-tanstack-chat")
})

it('uses the plan building blocks in the live examples', () => {
  expectCuratedFamily('plan')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'plan', previewName: 'plan-demo' })).toContain("data-plan")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'plan', previewName: 'plan-basic' })).toContain("2 of 4")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'plan', previewName: 'plan-description' })).toContain("TraceDescription")
})

it('uses the task building blocks in the live examples', () => {
  expectCuratedFamily('task')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'task', previewName: 'task-demo' })).toContain("steps.slice")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'task', previewName: 'task-basic' })).toContain("TraceCollapsible")
})

it('uses the queue building blocks in the live examples', () => {
  expectCuratedFamily('queue')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'queue', previewName: 'queue-demo' })).toContain("data-queue")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'queue', previewName: 'queue-basic' })).toContain("2 to do")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'queue', previewName: 'queue-descriptions' })).toContain("TraceDescription")
})

it('uses the sources building blocks in the live examples', () => {
  expectCuratedFamily('sources')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sources', previewName: 'sources-demo' })).toContain("source-url")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'sources', previewName: 'sources-basic' })).toContain("noreferrer")
})

it('uses the inline-citation building blocks in the live examples', () => {
  expectCuratedFamily('inline-citation')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'inline-citation', previewName: 'inline-citation-demo' })).toContain("HoverCardTrigger")
})

it('uses the reasoning building blocks in the live examples', () => {
  expectCuratedFamily('reasoning')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'reasoning', previewName: 'reasoning-demo' })).toContain("writer.reasoning")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'reasoning', previewName: 'reasoning-duration' })).toContain("1.7s")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'reasoning', previewName: 'reasoning-basic' })).toContain("Timing summary")
})

it('uses the chain-of-thought building blocks in the live examples', () => {
  expectCuratedFamily('chain-of-thought')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'chain-of-thought', previewName: 'chain-of-thought-demo' })).toContain("toolCallId")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'chain-of-thought', previewName: 'chain-of-thought-basic' })).toContain("Build activity")
})

it('uses the checkpoint building blocks in the live examples', () => {
  expectCuratedFamily('checkpoint')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'checkpoint', previewName: 'checkpoint-demo' })).toContain("rows.slice(0, index + 1)")
})

it('uses the confirmation building blocks in the live examples', () => {
  expectCuratedFamily('confirmation')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'confirmation', previewName: 'confirmation-demo' })).toContain("addToolApprovalResponse")
})

it('uses the tool building blocks in the live examples', () => {
  expectCuratedFamily('tool')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tool', previewName: 'tool-demo' })).toContain("dynamic-tool")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tool', previewName: 'tool-basic' })).toContain("Read project")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tool', previewName: 'tool-states' })).toContain("status=\"error\"")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tool', previewName: 'tool-sheet' })).toContain("SheetTitle")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'tool', previewName: 'tool-approval' })).toContain("addToolApprovalResponse")
})

it('uses the terminal building blocks in the live examples', () => {
  expectCuratedFamily('terminal')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'terminal', previewName: 'terminal-demo' })).toContain("data-logs")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'terminal', previewName: 'terminal-basic' })).toContain("Exit 0")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'terminal', previewName: 'terminal-error' })).toContain("Exit 1")
})

it('uses the stack-trace building blocks in the live examples', () => {
  expectCuratedFamily('stack-trace')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'stack-trace', previewName: 'stack-trace-demo' })).toContain("output-error")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'stack-trace', previewName: 'stack-trace-basic' })).toContain("RangeError")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'stack-trace', previewName: 'stack-trace-frames' })).toContain("3 frames")
})

it('uses the test-results building blocks in the live examples', () => {
  expectCuratedFamily('test-results')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'test-results', previewName: 'test-results-demo' })).toContain("tool-test")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'test-results', previewName: 'test-results-basic' })).toContain("skipped")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'test-results', previewName: 'test-results-suites' })).toContain("TestSuite")
})

it('uses the subagent building blocks in the live examples', () => {
  expectCuratedFamily('subagent')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'subagent', previewName: 'subagent-demo' })).toContain("preliminary")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'subagent', previewName: 'subagent-running' })).toContain("Spinner")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'subagent', previewName: 'subagent-basic' })).toContain("Review the lockfile")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'subagent', previewName: 'subagent-details' })).toContain("Badge")
})

it('uses the context building blocks in the live examples', () => {
  expectCuratedFamily('context')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'context', previewName: 'context-demo' })).toContain("Context used")
})

it('uses the file-tree building blocks in the live examples', () => {
  expectCuratedFamily('file-tree')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'file-tree', previewName: 'file-tree-demo' })).toContain("aria-current")
})

it('uses the model-selector building blocks in the live examples', () => {
  expectCuratedFamily('model-selector')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'model-selector', previewName: 'model-selector-demo' })).toContain("DropdownMenuRadioGroup")
})

it('uses the prompt-input building blocks in the live examples', () => {
  expectCuratedFamily('prompt-input')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'prompt-input', previewName: 'prompt-input-demo' })).toContain("AttachmentAction")
})

it('uses the suggestion building blocks in the live examples', () => {
  expectCuratedFamily('suggestion')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'suggestion', previewName: 'suggestion-demo' })).toContain("suggestions.map")
})

it('uses the chat building blocks in the live examples', () => {
  expectCuratedFamily('chat')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'chat', previewName: 'chat-demo' })).toContain("MessageScrollerProvider")
})

it('uses the theme-provider building blocks in the live examples', () => {
  expectCuratedFamily('theme-provider')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'theme-provider', previewName: 'theme-provider-demo' })).toContain("useTheme()")
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'theme-provider', previewName: 'mode-toggle' })).toContain("value=\"system\"")
})

it('uses the icon building blocks in the live examples', () => {
  expectCuratedFamily('icon')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'icon', previewName: 'icon-demo' })).toContain("createIcon(Camera)")
})

it('uses the message-parts building blocks in the live examples', () => {
  expectCuratedFamily('message-parts')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'message-parts', previewName: 'message-parts-demo' })).toContain("createMessageParts(message")
})

it('uses the is-mobile building blocks in the live examples', () => {
  expectCuratedFamily('is-mobile')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'is-mobile', previewName: 'is-mobile-demo' })).toContain("subscribeIsMobile(value")
})

it('uses the use-mobile building blocks in the live examples', () => {
  expectCuratedFamily('use-mobile')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-mobile', previewName: 'use-mobile-demo' })).toContain("useIsMobile()")
})

it('uses stable keys for ranges in the live selection example', () => {
  expectCuratedFamily('aria-selection')
  const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'aria-selection', previewName: 'aria-selection-demo' })
  if (!source) throw new Error('The aria-selection demo source is missing')
  expect(extractFictRegistryDependencies(source)).toEqual(['aria-selection', 'button'])
  expect(source).toContain('selected.toggle(day, event.shiftKey)')
  expect(source).toContain('aria-pressed={selected.has(day)}')
})

it('installs the portal owner helper with the panels used by its example', () => {
  expectCuratedFamily('overlay-branches')
  const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'overlay-branches', previewName: 'overlay-branches-demo' })
  if (!source) throw new Error('The overlay branches demo source is missing')
  expect(extractFictRegistryDependencies(source)).toEqual(['button', 'dropdown-menu', 'overlay-branches', 'popover'])
  expect(source).toContain('data-overlay-owners={owners}')
})

it('uses the render-element building blocks in the live examples', () => {
  expectCuratedFamily('render-element')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'render-element', previewName: 'render-element-demo' })).toContain("renderElement('button'")
})

it('uses the utils building blocks in the live examples', () => {
  expectCuratedFamily('utils')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'utils', previewName: 'utils-demo' })).toContain("formatNumber(limit)")
})

it('uses the use-sortable building blocks in the live examples', () => {
  expectCuratedFamily('use-sortable')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-sortable', previewName: 'use-sortable-demo' })).toContain("sortable.handle(step)")
})

it('uses the use-table building blocks in the live examples', () => {
  expectCuratedFamily('use-table')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-table', previewName: 'use-table-demo' })).toContain("<FlexRender cell={cell}")
})

it('uses the use-toast building blocks in the live examples', () => {
  expectCuratedFamily('use-toast')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-toast', previewName: 'use-toast-demo' })).toContain("notices.dismiss()")
})

it('uses the use-form building blocks in the live examples', () => {
  expectCuratedFamily('use-form')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-form', previewName: 'use-form-demo' })).toContain("form.setValue(")
})

it('uses the use-form-action building blocks in the live examples', () => {
  expectCuratedFamily('use-form-action')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-form-action', previewName: 'use-form-action-demo' })).toContain("data.get('points')")
})

it('uses the create-tanstack-chat building blocks in the live examples', () => {
  expectCuratedFamily('create-tanstack-chat')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'create-tanstack-chat', previewName: 'create-tanstack-chat-demo' })).toContain("script.get(count)")
})

it('uses the use-tanstack-chat building blocks in the live examples', () => {
  expectCuratedFamily('use-tanstack-chat')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-tanstack-chat', previewName: 'use-tanstack-chat-demo' })).toContain("chat.sendMessage(")
})

it('uses the use-chat building blocks in the live examples', () => {
  expectCuratedFamily('use-chat')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-chat', previewName: 'use-chat-demo' })).toContain("chat.sendMessage(")
})

it('uses the use-highlighted-code building blocks in the live examples', () => {
  expectCuratedFamily('use-highlighted-code')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'use-highlighted-code', previewName: 'use-highlighted-code-demo' })).toContain("useHighlightedCode(() => code")
})

it('uses the component-icons building blocks in the live examples', () => {
  expectCuratedFamily('component-icons')
  expect(loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'component-icons', previewName: 'component-icons-demo' })).toContain("<PanelLeftIcon")
})

it('uses design-aware glyphs in the example icon gallery', () => {
  expectCuratedFamily('example-icons')
  const source = loadFictExampleSource({ exampleRoot: repositoryExampleRoot, componentName: 'example-icons', previewName: 'example-icons-demo' })
  expect(source).toContain("from '@/lib/example-icons'")
  expect(source).toContain('<FolderIcon title="Folder" />')
})
