import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { argv, chdir, cwd as workingDirectory, execPath, stdout } from 'node:process'
import { pathToFileURL } from 'node:url'

import { transformJsx } from '@fictjs/shadcn-registry/transform'
import { renderToString } from '@fictjs/ssr'
import fict from '@fictjs/vite-plugin'
import { build, preview } from 'vite'

import {
  listBuiltinBlockNames,
  listBuiltinComponentNames,
  listBuiltinExampleNames,
  runAdd,
  runBlocksInstall,
  runInit,
} from '../dist/index.js'
import { materializeGuideSnippets } from './lib/guide-snippets.mjs'
import { checkMcp } from './lib/mcp-stdio.mjs'
import { checkBrowserExamples } from './lib/registry-browser.mjs'
import { registryPropChecks } from './lib/registry-props.mjs'

const root = path.resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)

// A consumer below the repo resolves the locked npm packages without linking Fict sources.
const cwd = mkdtempSync(path.join(root, 'fictcn-consumer-'))
const write = (file, source) => writeFileSync(path.join(cwd, file), source)
const javascript = argv.includes('--javascript')
const extension = javascript ? '.jsx' : '.tsx'
const options = { cwd, skipInstall: true }

function writeFixture(name, source) {
  // Only the hand-written probes and documentation need a conversion here.
  // Installed components, examples and blocks must come from the CLI as-is.
  const content = javascript ? transformJsx(source, { file: name + '.tsx' }) : source
  write('src/examples/' + name + extension, content)
}

function checkPackageTypes() {
  // Before creating the fixture package.json, self-reference the CLI's real export map.
  write('require.cts', `import cli = require('@fictjs/shadcn')
    import mcp = require('@fictjs/shadcn/mcp')
    mcp.createServer({ cwd: '.' })
    const connected: boolean = mcp.server.isConnected()
    const components: string[] = cli.listBuiltinComponentNames()
    const previews: string[] = cli.listBuiltinExampleNames()
    const view = cli.getBuiltinExample(previews[0])
    import parts = require('@fictjs/shadcn-message-parts')
    const part: number = parts.createMessageParts({ parts: [{ value: 1 }] }).all[0].part.value
    import utils = require('@fictjs/shadcn/utils')
    const styleMap: utils.StyleMap = utils.createStyleMap('.cn-card { @apply flex; }')
    import templates = require('@fictjs/shadcn/icons')
    const tabler: templates.IconLibrary = templates.iconLibraries.tabler
    import presets = require('@fictjs/shadcn/preset')
    const code: string = presets.encodePreset(presets.DEFAULT_PRESET_CONFIG)
    import api = require('@fictjs/shadcn/registry')
    import schemas = require('@fictjs/shadcn/schema')
    const installed: Promise<void> = api.addRegistryItems(['button'], { dryRun: true })
    const directory: Promise<schemas.Registry> = api.getRegistry('@fict')
    const example: schemas.RegistryItem = api.registryItemSchema.parse({ name: 'sample', type: 'registry:example' })
    import registry = require('@fictjs/shadcn-registry')
    import schema = require('@fictjs/shadcn-registry/schema')
    import transforms = require('@fictjs/shadcn-registry/transform')
    const logical: string = transforms.applyRtlMapping('pl-4')
    const entry: schema.RegistryItem = registry.registryItemSchema.parse({ name: 'kit', type: 'registry:item' })
    const endpoint: string = registry.resolveRegistryRequest('https://example.org/{name}', entry.name, 'nova').url
    const loadItem: (item: string, options?: api.LoadRegistryOptions) => Promise<schemas.RegistryItem> = api.loadRegistryItem
    const validate: (options?: registry.RegistrySourceOptions) => Promise<registry.RegistryValidationReport> = registry.validateRegistry
    import styles = require('@fictjs/shadcn-styles')
    const mira: styles.StyleMap = styles.getStyleMap('mira')
    styles.resolveStyleClasses('cn-button', mira)
    import glyphs = require('@fictjs/shadcn-icons/hugeicons')
    glyphs.SelectorIcon({ size: 16 })
    import icons = require('@fictjs/shadcn-icons')
    import lucide = require('lucide')
    const Download = icons.createIcon(lucide.Download)
    import typeset = require('@fictjs/shadcn-typeset')
    const rhythm: typeset.Typeset = typeset.parseTypeset('?scale=18')
    import themes = require('@fictjs/shadcn-themes')
    const themeScript: string = themes.getThemeScript({ defaultTheme: 'system' })
    import markdown = require('@fictjs/shadcn-markdown')
    markdown.renderMarkdown('**Welcome**', { mode: 'streaming' })
    import actions = require('@fictjs/shadcn-form/action')
    actions.createFormAction(previous => previous, { done: false }).dispose()
    import forms = require('@fictjs/shadcn-form')
    const model = forms.createForm({ defaultValues: { title: '' } })
    model.setValue('title', 'Updated')
    model.dispose()
    import adapter = require('@fictjs/shadcn-tanstack-ai')
    const text: string = adapter.getMessageText({ parts: [{ type: 'text', content: 'OK' }] })
    import chat = require('@fictjs/shadcn-chat')
    const initial: chat.ChatStatus = new chat.Chat().status
    import table = require('@fictjs/shadcn-table')
    table.fictReactivity().unmount?.()
    import charts = require('@fictjs/shadcn-charts')
    import calendar = require('@fictjs/shadcn-primitives/calendar')
    calendar.calendarSystem().days(new Date())
    import motion = require('@fictjs/shadcn-primitives/message-animations')
    const preset: motion.MessageAnimationPreset = motion.MESSAGE_ANIMATIONS['slide-up']
    motion.animateMessage(null, preset.id)
    import carousel = require('@fictjs/shadcn-primitives/carousel')
    charts.buildPlot({ type: 'bar', data: [] })
    carousel.createCarouselController().next()
  `)
  write('import.mts', `import { listBuiltinBlockNames } from '@fictjs/shadcn'
    const blocks: string[] = listBuiltinBlockNames()
    import { transformStyle, createStyleMap } from '@fictjs/shadcn/utils'
    const styled: string = transformStyle('<div class="cn-box"/>', { styleMap: createStyleMap('.cn-box { @apply grid; }') })
    import { iconLibraries, getIconModuleSpecifier } from '@fictjs/shadcn/icons'
    import type { IconLibraryName } from '@fictjs/shadcn-icons/templates'
    const libraryName: IconLibraryName = 'lucide'
    const iconModule = getIconModuleSpecifier(iconLibraries[libraryName].import)
    import { generateRandomConfig, type PresetConfig } from '@fictjs/shadcn/preset'
    const design: PresetConfig = generateRandomConfig()
    import { searchRegistryItems, resolveRegistryItems, searchRegistries, getRegistryItems } from '@fictjs/shadcn/registry'
    const manifests: Promise<RegistryItem[]> = getRegistryItems(['select'])
    const paths = resolveRegistryItems(['chart-example']).then(tree => tree.files?.map(file => file.path))
    const results: Promise<string[]> = searchRegistries(['@fict'], { types: ['ui'] }).then(page => page.items.map(item => item.addCommandArgument))
    import { registryItemSchema, type RegistryItem } from '@fictjs/shadcn/schema'
    const item: RegistryItem = registryItemSchema.parse({ name: 'card', type: 'registry:ui' })
    searchRegistryItems([item], 'card')
    import { loadRegistry, buildRegistry, registrySchema, resolveRegistryRequest } from '@fictjs/shadcn-registry'
    import type { Registry, RegistryConfig } from '@fictjs/shadcn-registry/schema'
    import { transformDirection } from '@fictjs/shadcn-registry/transform'
    const getCatalog: () => Promise<Registry> = loadRegistry
    const source: string = transformDirection('<div class="ml-2" />')
    const catalog: Registry = registrySchema.parse({ name: 'demo', homepage: 'https://example.org', items: [] })
    const sources: RegistryConfig = { '@team': 'https://example.org/{name}' }
    const headers: Record<string, string> = resolveRegistryRequest(sources['@team'], catalog.name, 'lyra').headers
    buildRegistry({ dryRun: true })
    import { styles, resolveStyleClasses } from '@fictjs/shadcn-styles'
    styles.map(item => resolveStyleClasses('cn-input', item.name))
    import { createMessageParts, type MessagePartOf } from '@fictjs/shadcn-message-parts'
    const message = { role: 'user', parts: [{ type: 'text', text: 'hi' }] }
    const part: MessagePartOf<typeof message> = createMessageParts(message).texts[0].part
    // @ts-expect-error the part has no other fields
    part.missing
    import { CheckIcon } from '@fictjs/shadcn-icons/tabler'
    CheckIcon({ title: 'Saved' })
    import { Icon } from '@fictjs/shadcn-icons'
    import { ArrowLeft } from 'lucide'
    Icon({ icon: ArrowLeft, absoluteStrokeWidth: true, size: 32 })
    // @ts-expect-error only named Lucide nodes
    Icon({ icon: 'ArrowLeft' })
    import { createTypeset } from '@fictjs/shadcn-typeset'
    const presetCss: string = createTypeset({ heading: 'inherit' }).css
    import { useTheme, ThemeProvider } from '@fictjs/shadcn-themes'
    useTheme().setTheme(previous => previous === 'dark' ? 'light' : 'dark')
    // @ts-expect-error unknown preference
    useTheme().setTheme('contrast')
    import { renderMarkdown } from '@fictjs/shadcn-markdown'
    renderMarkdown('# README', { components: { code: block => block.code } })
    import { createFormAction } from '@fictjs/shadcn-form/action'
    const action = createFormAction(previous => previous + 1, 0)
    const count: number = action.state()
    import { createForm } from '@fictjs/shadcn-form'
    const form = createForm({ defaultValues: { emails: [{ address: '' }] } })
    const address: string = form.value('emails[0].address')
    // @ts-expect-error the field is a string
    form.setValue('emails[0].address', 42)
    form.dispose()
    import { useTanStackChat } from '@fictjs/shadcn-tanstack-ai'
    import { z } from 'zod'
    const schema = z.object({ title: z.string() })
    const ai = useTanStackChat({ connection: { async *connect() {} }, outputSchema: schema })
    const title: string | undefined = ai.final()?.title
    // @ts-expect-error the response has no subtitle
    ai.partial().subtitle
    import { Chat, useChat } from '@fictjs/shadcn-chat'
    const initial = new Chat().messages
    import { FlexRender, useTable } from '@fictjs/shadcn-table'
    import { QRCode } from '@fictjs/shadcn-primitives/qr-code'
    import { ChartPlot } from '@fictjs/shadcn-charts'
    import { createToaster } from '@fictjs/shadcn-primitives/toast'
    const notice: string = createToaster().success('Done')
    import { createCombobox } from '@fictjs/shadcn-primitives/combobox'
    import { animateMessage, type MessageAnimationId } from '@fictjs/shadcn-primitives/message-animations'
    const animation: MessageAnimationId = 'blur-fade'
    animateMessage(null, animation)
    import { MessageScroller } from '@fictjs/shadcn-primitives/message-scroller'
    import { Questionnaire } from '@fictjs/shadcn-primitives/questionnaire'
    const parts = [QRCode, FlexRender, useTable, ChartPlot, createCombobox, MessageScroller, Questionnaire]
  `)
  const apiGuide = readFileSync(path.join(root, 'apps/v4/content/docs/registry/api-reference.mdx'), 'utf8')
  const guideFiles = [...apiGuide.matchAll(/^```ts\n([\s\S]*?)\n```$/gm)].map((match, index) => {
    const file = 'registry-client-' + index + '.mts'
    write(file, match[1])
    return file
  })
  assert.equal(guideFiles.length, 4)
  execFileSync(execPath, [
    require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--verbatimModuleSyntax',
    '--module', 'Node16', '--target', 'ES2022', 'require.cts', 'import.mts', ...guideFiles,
  ], { cwd, stdio: 'inherit' })
  for (const file of guideFiles) rmSync(path.join(cwd, file))
  rmSync(path.join(cwd, 'require.cts'))
  rmSync(path.join(cwd, 'import.mts'))
}

async function prepareConsumer() {
  write('package.json', JSON.stringify({ name: 'registry-consumer', private: true, type: 'module' }))
  for (const mod of [require('@fictjs/shadcn-typeset'), await import('@fictjs/shadcn-typeset')]) {
    assert.equal(mod.createTypeset().className, 'typeset typeset-docs')
  }
  assert.equal(readFileSync(require.resolve('@fictjs/shadcn-typeset/typeset.css'), 'utf8'),
    readFileSync(require.resolve('@fictjs/shadcn/typeset.css'), 'utf8'))
  for (const utils of [require('@fictjs/shadcn/utils'), await import('@fictjs/shadcn/utils')]) {
    const styleMap = utils.createStyleMap('.wrapper .cn-card { @apply flex; }')
    assert.equal(utils.transformStyle('<div class="cn-card" />', { styleMap }), '<div class="flex" />')
  }
  const catalog = JSON.parse(readFileSync(path.join(root, 'apps/v4/public/r/icons/index.json'), 'utf8'))
  const icons = await import('@fictjs/shadcn/icons')
  assert.deepEqual(icons.iconLibraries, require('@fictjs/shadcn-icons/templates').iconLibraries)
  for (const { name: library, import: template } of Object.values(icons.iconLibraries)) {
    const entry = require('@fictjs/shadcn/icons').getIconModuleSpecifier(template)
    assert.equal(entry, '@fictjs/shadcn-icons/' + library)
    for (const mod of [require(entry), await import(entry)]) {
      for (const [name, providers] of Object.entries(catalog)) {
        const svg = renderToString(() => mod[name]({ title: name }))
        assert.match(svg, /<(path|circle|rect|line|ellipse|polyline|polygon)\b/)
        assert.ok(svg.includes('data-icon-library="' + library + '"'))
        assert.ok(svg.includes('data-icon-name="' + providers[library] + '"'))
      }
    }
  }
  const transformEntry = '@fictjs/shadcn-registry/transform'
  for (const mod of [require(transformEntry), await import(transformEntry)]) {
    assert.equal(mod.transformDirection('<div class="ml-2" />'), '<div class="ms-2" />')
    assert.equal(mod.transformRegistryImports("import c from 'clsx'", 'cn').changes, 1)
  }
  for (const mod of [require('@fictjs/shadcn/preset'), await import('@fictjs/shadcn/preset')]) {
    assert.deepEqual(mod.decodePreset('b0'), mod.DEFAULT_PRESET_CONFIG)
    assert.equal(mod.isValidPreset(mod.generateRandomPreset()), true)
  }
  for (const mod of [require('@fictjs/shadcn/schema'), await import('@fictjs/shadcn/schema')]) {
    assert.equal(mod.registryItemTypeSchema.safeParse('registry:example').success, true)
  }
  for (const mod of [
    require('@fictjs/shadcn-registry'), await import('@fictjs/shadcn-registry'),
    require('@fictjs/shadcn/registry'), await import('@fictjs/shadcn/registry'),
  ]) {
    const request = mod.resolveRegistryRequest('https://example.org/{style}/{name}', 'card', 'nova')
    assert.equal(request.url, 'https://example.org/nova/card')
    assert.equal(typeof mod.buildRegistry, 'function')
    assert.equal(typeof mod.loadRegistry, 'function')
    assert.equal(typeof mod.loadRegistryItem, 'function')
    await assert.rejects(mod.loadRegistry({ cwd }), mod.RegistryLocalFileError)
    assert.equal(typeof mod.validateRegistry, 'function')
    assert.equal(mod.registryItemSchema.parse({ name: 'news', type: 'registry:ui' }).name, 'news')
  }
  for (const api of [require('@fictjs/shadcn/registry'), await import('@fictjs/shadcn/registry')]) {
    const catalog = await api.getRegistry('@fict', { cwd })
    assert.ok(catalog.items.some(item => item.name === 'button-group-example' && item.type === 'registry:example'))
    const result = await api.searchRegistries(['@fict'], { cwd, query: 'btton', types: ['ui'], limit: 1 })
    assert.equal(result.items[0].addCommandArgument, '@fict/button')
    const tree = await api.resolveRegistryItems(['button-group-example'], { cwd })
    assert.ok(tree.files.some(file => file.path.endsWith('/tooltip.tsx')))
    await assert.rejects(api.getRegistryItems(['not-in-the-registry'], { cwd }), api.RegistryItemNotFoundError)
  }
  await runInit(javascript ? { ...options, tsx: false } : options)
  for (const mcp of [require('@fictjs/shadcn/mcp'), await import('@fictjs/shadcn/mcp')]) {
    assert.equal(mcp.server.isConnected(), false)
    const isolated = mcp.createServer({ cwd })
    assert.notEqual(isolated, mcp.server)
    await isolated.close()
    assert.equal(mcp.server.isConnected(), false)
  }
  await checkMcp(cwd)
  await runAdd({ ...options, components: listBuiltinComponentNames() })
  await runBlocksInstall({ ...options, blocks: listBuiltinBlockNames() })
  // A strict consumer must not pick up the AI peer's unrelated media declarations.
  if (!javascript) execFileSync(execPath, [
    require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--verbatimModuleSyntax',
    '--module', 'ESNext', '--moduleResolution', 'Bundler', '--target', 'ES2022',
    'src/lib/hooks/use-tanstack-chat.ts', 'src/lib/hooks/create-tanstack-chat.d.ts',
  ], { cwd, stdio: 'inherit' })

  const examples = path.join(cwd, 'src/examples')
  const installed = await runAdd({ ...options, components: listBuiltinExampleNames() })
  assert.deepEqual(installed.skipped, [])
  assert.deepEqual(readdirSync(examples).sort(), listBuiltinExampleNames().map(name => name + extension).sort())
  assert.deepEqual(require('../dist/index.cjs').listBuiltinExampleNames(), listBuiltinExampleNames())
  assert.ok(require('../dist/index.cjs').getBuiltinExample('button-group-example').files.length)
  stdout.write(`Installed ${listBuiltinExampleNames().length} offline Fict examples.\n`)
  // Compile and mount *every* installed block including legacy nested names.
  // Type-only checks miss invalid reactive spreads and controls that fail during setup.
  const blocks = listBuiltinBlockNames()
  for (const name of blocks) {
    const file = 'src/components/blocks/' + name + extension
    const source = readFileSync(path.join(cwd, file), 'utf8')
    const component = source.match(/^export function (\w+)\(/m)?.[1]
    assert.ok(component, 'Block has no named root component: ' + name)
    const alias = 'block-' + name.replaceAll('/', '-')
    write(`src/examples/${alias}${extension}`, `export { ${component} as default } from '@/components/blocks/${name}'\n`)
  }
  stdout.write(`Installed ${blocks.length} standalone Fict blocks.\n`)
  writeFixture('registry-home-cards', readFileSync(path.join(root, 'apps/v4/preview/scaffold/src/home-cards.tsx'), 'utf8'))
  const fixtures = path.join(root, 'scripts/fixtures')
  for (const file of readdirSync(fixtures).filter(file => /^registry-.*\.tsx$/.test(file))) {
    writeFixture(path.basename(file, '.tsx'), readFileSync(path.join(fixtures, file), 'utf8'))
  }
  for (const fixture of ['scroller', 'questionnaire']) {
    const source = readFileSync(path.join(root, `scripts/fixtures/primitive-${fixture}.tsx`), 'utf8')
    writeFixture('primitive-' + fixture, source)
    writeFixture('installed-' + fixture, source.replaceAll('@fictjs/shadcn-primitives/', '@/lib/primitives/'))
  }
  const docs = path.join(root, 'apps/v4/content/docs/components/fict')
  const installedExamples = new Set(readdirSync(examples))
  const { pages } = JSON.parse(readFileSync(path.join(docs, 'meta.json'), 'utf8'))
  for (const name of pages) {
    const guide = readFileSync(path.join(docs, `${name}.mdx`), 'utf8')
    const usage = guide.match(/## Usage\n\n```tsx\n([\s\S]*?)\n```/)?.[1]
    assert.ok(usage, `No Usage example for ${name}`)
    // Exercise the public copy-and-paste snippet in the same SSR and client
    // passes as installed examples. tsc alone misses provider and portal errors.
    assert.match(usage, /^export default /m, `Missing default Usage component for ${name}`)
    assert.ok(!installedExamples.has('usage-' + name + extension), `Duplicate usage fixture: ${name}`)
    writeFixture('usage-' + name, usage)
  }
  if (javascript) {
    const files = readdirSync(path.join(cwd, 'src'), { recursive: true })
    assert.deepEqual(files.filter(file => /\.[cm]?tsx?$/i.test(file) && !/\.d\.[cm]?ts$/i.test(file)), [],
      'A JavaScript consumer must not require TypeScript source files')
    stdout.write(`Checking JavaScript output and ${pages.length} component guides.\n`)
    execFileSync(execPath, [
      require.resolve('typescript/bin/tsc'), '--noEmit', '--project', 'jsconfig.json',
    ], { cwd, stdio: 'inherit' })
  } else {
    write('src/component-props.tsx', readFileSync(path.join(fixtures, 'component-props.tsx'), 'utf8'))
    const { registryProps } = JSON.parse(readFileSync(path.join(root, 'test/fixtures/react-registry.json'), 'utf8'))
    const checks = registryPropChecks(registryProps)
    write('src/registry-props.ts', checks.source)
    stdout.write(`Checking ${checks.count} UI prop names across Radix, Base, Aria, UI SDK, New York v4 and the featured apps, including RTL.\n`)
    const snippets = materializeGuideSnippets(cwd)
    stdout.write(`Checking ${snippets.length} guide snippets and ${pages.length} component guides.\n`)
    execFileSync(execPath, [
      require.resolve('typescript/bin/tsc'), '--noEmit', '--verbatimModuleSyntax', '--types', 'node',
    ], { cwd, stdio: 'inherit' })
  }

  // Use explicit imports so the compiler can follow every example's local module graph.
  const files = readdirSync(examples, { recursive: true }).filter(file => file.endsWith(extension)).sort()
  const names = files.map(file => path.basename(file, extension))
  assert.ok(names.length > 0, 'No Fict examples found')
  assert.equal(new Set(names).size, names.length, 'Duplicate example names')
  const imports = files.map((file, i) =>
    `import Example${i} from ${JSON.stringify('./src/examples/' + file.split(path.sep).join('/'))}`)
  const entries = names.map((name, i) => `  ${JSON.stringify(name)}: Example${i}`)
  write(javascript ? 'examples.js' : 'examples.ts', [...imports, 'export default {', entries.join(',\n'), '}'].join('\n'))
  return names
}

function viteConfig() {
  return {
    root: cwd,
    configFile: false,
    plugins: [fict()],
    resolve: { alias: { '@': path.join(cwd, 'src') } },
    build: { minify: false, reportCompressedSize: false },
  }
}

async function checkSSR(names) {
  write('server' + extension, `
    import { renderToString, renderToStringAsync } from '@fictjs/ssr'
    import examples from './examples'
    import { toast } from '@/components/ui/toast'
    export function checkToastIsolation() {
      function Probe() {
        toast.info('Server-only value', { duration: 0 })
        return <span>{toast.toasts().length}</span>
      }
      renderToString(() => <Probe />)
      return toast.toasts().length
    }
    export function renderReadyExample(name) {
      const Demo = examples[name]
      return renderToStringAsync(() => <Demo />)
    }
    export function renderExample(name) {
      const Demo = examples[name]
      return renderToString(() => <Demo />)
    }
  `)
  const config = viteConfig()
  await build({
    ...config,
    build: { ...config.build, ssr: path.join(cwd, 'server' + extension), outDir: 'dist-ssr' },
  })
  const { renderExample, renderReadyExample, checkToastIsolation } = await import(pathToFileURL(path.join(cwd, 'dist-ssr/server.js')).href)
  assert.equal(checkToastIsolation(), 0, 'A request must never publish to the shared browser queue')
  for (const name of names) {
    try {
      const html = renderExample(name)
      assert.ok(html.trim(), 'Empty SSR output')
      if (name === 'sidebar-rsc') {
        assert.match(html, /Loading projects/)
        assert.doesNotMatch(html, /Marketing/)
        const ready = await renderReadyExample(name)
        assert.doesNotMatch(ready, /Loading projects/)
        assert.match(ready, /Marketing/)
      }
      if (name === 'primitive-scroller' || name === 'installed-scroller') {
        assert.match(html, /data-pending-scroll=""/)
        assert.doesNotMatch(html, /\[native code\]/)
        assert.match(html, /role="log"/)
        assert.match(html, /data-message-id="m9"/)
      }
      if (name === 'primitive-questionnaire' || name === 'installed-questionnaire') {
        assert.match(html, /aria-valuenow="1"/)
        assert.match(html, /aria-valuemax="3"/)
        assert.match(html, /data-status="unanswered"/)
        assert.doesNotMatch(html, /\[native code\]/)
      }
      if (name === 'registry-avatar') {
        assert.match(html, /data-slot="avatar-fallback"/)
        assert.match(html, />JD</)
        assert.doesNotMatch(html, /data-slot="avatar-image"/)
      }
      if (name === 'registry-select') {
        assert.match(html, /data-slot="select-value"[^>]*>(?:<!--[^>]*-->)*London/)
      }
      if (name === 'registry-signals') {
        assert.match(html, /aria-valuenow="25"/)
        assert.match(html, /data-orientation="horizontal"/)
        assert.ok(html.includes('h-px w-full'), 'The server should render a horizontal separator')
        assert.ok(html.includes('translateX(-75%)'), 'The progress indicator should agree with the server value')
      }
    } catch (cause) {
      throw new Error(`SSR failed for ${name}`, { cause })
    }
  }
  stdout.write(`Server rendered ${names.length} examples.\n`)
}

async function checkClient(names) {
  write('index.html', `<!doctype html><div id="app"></div><script type="module" src="/client${extension}"></script>`)
  write('client' + extension, `
    import { render } from 'fict'
    import './src/styles/globals.css'
    import examples from './examples'
    const root = document.getElementById('app')
    let dispose
    window.mountExample = name => {
      dispose?.()
      root.replaceChildren()
      const Demo = examples[name]
      dispose = render(() => <Demo />, root)
    }
    window.unmountExample = () => {
      dispose?.()
      dispose = undefined
    }
  `)
  await build(viteConfig())
  const server = await preview({ root: cwd, configFile: false, preview: { host: '127.0.0.1', port: 0 } })
  try {
    await checkBrowserExamples(server.resolvedUrls.local[0], names)
  } finally {
    await server.close()
  }
}

const previousDirectory = workingDirectory()
try {
  // Match a real project's working directory for Tailwind 4 source discovery.
  chdir(cwd)
  if (!javascript) checkPackageTypes()
  const names = await prepareConsumer()
  await checkSSR(names)
  await checkClient(names)
  stdout.write(`Verified ${names.length} Fict examples in Chromium.\n`)
} finally {
  chdir(previousDirectory)
  rmSync(cwd, { recursive: true, force: true })
}
