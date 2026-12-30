// Usage: node scripts/snapshot-react-registry.mjs /path/to/shadcn-ui/ui
// Read source files as syntax only. Never run code from the reference checkout.
import { deepStrictEqual } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { argv } from 'node:process'
import { URL } from 'node:url'
import { iconKey, referenceDocumentIcons, referenceIconRows } from './lib/gallery-icons.mjs'
import { rowSnapshot, staticRows } from './lib/static-data.mjs'
import { cliReference } from './lib/cli-reference.mjs'
import { referenceProps } from './lib/registry-props.mjs'
import { compoundMembers, galleryTitles, previewCards, registrySlots, registrySymbols, registryTools } from './lib/registry-symbols.mjs'

if (!argv[2]) throw new Error('Pass a local shadcn-ui/ui checkout.')
const root = path.resolve(argv[2])
const registry = path.join(root, 'apps/v4/registry')
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
const bases = ['bases/radix', 'bases/base', 'bases/aria', 'bases/ui-sdk', 'new-york-v4']
// A public entry can be backed by a differently named source module.
// Pin the published names and types independently of the TS export checks.
const published = JSON.parse(readFileSync(path.join(root, 'apps/v4/public/r/index.json'), 'utf8'))
const publicIndex = Object.create(null)
for (const { name, type } of published) {
  if (typeof name !== 'string' || !name || !type?.startsWith('registry:') || Object.hasOwn(publicIndex, name)) {
    throw new Error('Invalid public registry entry: ' + name)
  }
  publicIndex[name] = type
}
if (!published.length) throw new Error('Empty public registry index')

// Documentation includes compositions (for example, Typography) that
// cannot be discovered by enumerating installable UI entries.
const guideTopics = {}
for (const section of ['components', 'ai-elements', 'forms', 'helpers', 'react', 'utils']) {
  const directory = path.join(root, 'apps/v4/content/docs', section)
  const names = new Set()
  for (const file of readdirSync(directory, { recursive: true })) {
    const { name, ext } = path.parse(file)
    if (ext === '.mdx' && name !== 'index' && !name.startsWith('_')) names.add(name)
  }
  if (!names.size) throw new Error('No documentation topics for ' + section)
  guideTopics[section] = [...names].sort()
}

const modules = new Map()
const slots = new Map()
function addModule(file, code) {
  const name = path.parse(file).name
  const names = modules.get(name) ?? new Set()
  for (const symbol of registrySymbols(file, code)) names.add(symbol)
  modules.set(name, names)
}

const blocks = new Set()
const previews = {}
const examples = new Set()
const galleries = new Map()
const docsIcons = new Map()
function addExamples(dir, includeGalleries = false) {
  if (!existsSync(dir)) return
  for (const file of readdirSync(dir)) {
    if (file.startsWith('_') || !file.endsWith('.tsx')) continue
    const name = path.parse(file).name
    examples.add(name)
    const code = readFileSync(path.join(dir, file), 'utf8')
    if (!includeGalleries) {
      const icons = referenceDocumentIcons(file, code)
      if (icons.size) docsIcons.set(name, [...new Set([...(docsIcons.get(name) ?? []), ...icons])].sort())
      continue
    }
    const titles = galleryTitles(file, code)
    if (titles.length) galleries.set(name, [...new Set([...(galleries.get(name) ?? []), ...titles])].sort())
  }
}
for (const base of bases) {
  const baseDir = path.join(registry, base)
  addExamples(path.join(baseDir, 'examples'), true)
  for (const folder of ['ui', 'hooks', 'lib', 'components']) {
    const dir = path.join(baseDir, folder)
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).sort()) {
      if (file.startsWith('_') || !/\.tsx?$/.test(file)) continue
      const code = readFileSync(path.join(dir, file), 'utf8')
      addModule(file, code)
      if (folder === 'ui') {
        const id = path.parse(file).name
        const names = new Set([...(slots.get(id) ?? []), ...registrySlots(file, code)])
        if (names.size) slots.set(id, [...names].sort())
      }
    }
  }
  for (const file of readdirSync(path.join(baseDir, 'blocks'), { withFileTypes: true })) {
    if (!file.isDirectory() || file.name.startsWith('_')) continue
    blocks.add(file.name)
    const entry = path.join(baseDir, 'blocks', file.name, 'index.tsx')
    if (file.name.startsWith('preview') && existsSync(entry)) {
      const names = previewCards(entry, readFileSync(entry, 'utf8'))
      previews[file.name] = [...new Set([...(previews[file.name] ?? []), ...names])].sort()
    }
  }
}

const charts = readdirSync(path.join(registry, 'new-york-v4/charts'))
  .filter(file => /^chart-.+\.tsx$/.test(file))
  .map(file => path.parse(file).name)
  .sort()
// Older published items include additional entry points (including the
// use-toast hook and toaster component inside the same registry item).
const legacyBlocks = new Set()
const themes = new Set()
for (const style of ['default', 'new-york']) {
  const dir = path.join(root, 'apps/v4/public/r/styles', style)
  for (const file of readdirSync(dir).filter(name => name.endsWith('.json'))) {
    const item = JSON.parse(readFileSync(path.join(dir, file), 'utf8'))
    if (['registry:ui', 'registry:hook', 'registry:lib'].includes(item.type)) {
      for (const { path: modulePath, content } of item.files) addModule(modulePath, content)
    } else if (item.type === 'registry:example') {
      examples.add(item.name)
    } else if (item.type === 'registry:theme') {
      themes.add(item.name)
    } else if (item.type === 'registry:block' && !blocks.has(item.name) && !charts.includes(item.name)) {
      legacyBlocks.add(item.name)
    }
  }
}

// The documentation examples are a separate catalog from registry/bases.
// Include every maintained framework base but never generated index files.
const registryExamples = [...examples].sort()
examples.clear()
for (const base of bases.filter(name => name.startsWith('bases/'))) {
  addExamples(path.join(root, 'apps/v4/examples', path.basename(base)))
}
const paletteSource = readFileSync(path.join(registry, 'themes.ts'), 'utf8')
const palettes = [...paletteSource.matchAll(/^ {4}name: "([a-z-]+)",$/gm)].map(match => match[1]).sort()
if (!palettes.length) throw new Error('Missing v4 palettes')
// The featured /examples routes sit outside the registries and are installed
// as complete applications. The RTL page is itself a gallery of components.
const routes = path.join(root, 'apps/v4/app/(app)/examples')
// The landing page imports both content and decorative skeletons. Only
// mounted, non-skeleton cards participate in the interactive comparison.
const home = path.join(routes, '../(root)/cards/index.tsx')
const homeCards = previewCards(home, readFileSync(home, 'utf8'), specifier =>
  /^\.\/[\w-]+$/.test(specifier) || specifier.startsWith('@/examples/'))
if (!homeCards.length) throw new Error('Missing landing page cards')
const showcases = readdirSync(routes).filter(name => existsSync(path.join(routes, name, 'page.tsx'))).sort()
const rtlGallery = readdirSync(path.join(routes, 'rtl/components'))
  .filter(file => file !== 'index.tsx' && file.endsWith('.tsx'))
  .map(file => path.parse(file).name)
  .sort()
if (!showcases.length || !rtlGallery.length) throw new Error('Missing featured example routes or RTL components')
// The showcase and the four published dashboard variants share the same
// reports, time series and detail drawer data. Reject drift between them.
function dashboardData(directory) {
  const chart = name => {
    const file = path.join(directory, 'components', name + '.tsx')
    return staticRows(file, readFileSync(file, 'utf8'), 'chartData')
  }
  return {
    dashboardTableRows: rowSnapshot(JSON.parse(readFileSync(path.join(directory, 'data.json'), 'utf8'))),
    visitorChartData: rowSnapshot(chart('chart-area-interactive')),
    monthlyVisits: rowSnapshot(chart('data-table').map(({ month, ...values }) => ({ label: month, ...values }))),
  }
}
const showcaseData = {
  dashboard: dashboardData(path.join(routes, 'dashboard')),
  tasks: { taskRows: rowSnapshot(JSON.parse(readFileSync(path.join(routes, 'tasks/data/tasks.json'), 'utf8'))) },
}
for (const base of ['bases/radix', 'bases/aria', 'bases/base', 'new-york-v4']) {
  deepStrictEqual(dashboardData(path.join(registry, base, 'blocks/dashboard-01')), showcaseData.dashboard)
}
// Use Radix (the Fict component base) for the exact icon combinations.
const galleryIcons = {}
const radix = path.join(registry, 'bases/radix')
function recordIcons(name, filename) {
  const rows = referenceIconRows(filename, readFileSync(path.join(radix, filename), 'utf8'))
  if (rows.length) galleryIcons[name] = [...new Set(rows.map(iconKey))].sort()
}
for (const file of readdirSync(path.join(radix, 'examples')).sort()) {
  if (file.endsWith('.tsx') && !file.startsWith('_')) recordIcons(path.parse(file).name, 'examples/' + file)
}
recordIcons('preview', 'blocks/preview/cards/icon-preview-grid.tsx')
// Resolve wildcard entry points to the modules that actually declare the API.
// Inspect TypeScript syntax only, including the named parts of compound widgets.
const packageModule = (paths, compound) => {
  const all = new Set()
  const values = new Set()
  const members = {}
  for (const relative of paths) {
    const file = path.join(root, 'packages', relative + '.ts')
    const code = readFileSync(file, 'utf8')
    for (const name of registrySymbols(file, code)) all.add(name)
    for (const name of registrySymbols(file, code, true)) values.add(name)
    if (compound) members[compound] = compoundMembers(file, code, compound)
  }
  return { values: [...values].sort(), types: [...all].filter(name => !values.has(name)).sort(), members }
}
const packageExports = {
  shadcn: packageModule(['registry/src/registry/api', 'shadcn/src/utils/registry-api']),
  'shadcn/registry': packageModule(['registry/src/registry/index']),
  'shadcn/schema': packageModule(['registry/src/registry/schema']),
  'shadcn/icons': packageModule(['registry/src/icons/libraries', 'shadcn/src/icons/templates']),
  'shadcn/mcp': packageModule(['shadcn/src/mcp/index']),
  'shadcn/utils': packageModule(['shadcn/src/utils/index']),
  'shadcn/preset': packageModule(['shadcn/src/preset/index']),
  '@shadcn/react/message-scroller': packageModule(['react/src/message-scroller/index'], 'MessageScroller'),
  '@shadcn/react/questionnaire': packageModule(['react/src/questionnaire/index'], 'Questionnaire'),
}
const mcp = path.join(root, 'packages/shadcn/src/mcp/index.ts')
const snapshot = {
  charts,
  cliCommands: cliReference(path.join(root, 'packages/shadcn/src')),
  mcpTools: registryTools(mcp, readFileSync(mcp, 'utf8')),
  packageExports,
  revision,
  publicIndex,
  guideTopics,
  bases,
  registryProps: referenceProps([
    routes,
    ...bases.filter(base => base.startsWith('bases/')).map(base => path.join(root, 'apps/v4/examples', path.basename(base))),
    ...bases.flatMap(base =>
      ['examples', 'blocks', 'charts'].map(folder => path.join(registry, base, folder))),
  ]),
  slots: Object.fromEntries([...slots.keys()].sort().map(id => [id, slots.get(id)])),
  modules: Object.fromEntries([...modules.keys()].sort().map(key => [key, [...modules.get(key)].sort()])),
  blocks: [...blocks].sort(),
  legacyBlocks: [...legacyBlocks].sort(),
  themes: [...themes].sort(),
  palettes,
  previews,
  homeCards,
  showcases,
  showcaseData,
  rtlGallery,
  galleryIcons,
  docsIcons: Object.fromEntries([...docsIcons.keys()].sort().map(key => [key, docsIcons.get(key)])),
  galleries: Object.fromEntries([...galleries.keys()].sort().map(key => [key, galleries.get(key)])),
  registryExamples,
  docsExamples: [...examples].sort(),
}
const output = new URL('../test/fixtures/react-registry.json', import.meta.url)
writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n')
