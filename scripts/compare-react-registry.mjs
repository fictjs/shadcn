import { existsSync, readFileSync } from 'node:fs'
import { argv, stdout } from 'node:process'
import { getShadcnRegistryIndex, listBuiltinBlockNames, listBuiltinComponentNames, listBuiltinThemeNames, renderComponentFiles, DEFAULT_CONFIG } from '../dist/index.js'
import { URL } from 'node:url'
import { rowSnapshot, staticRows } from './lib/static-data.mjs'
import { documentIconNames, renderedIconKeys } from './lib/gallery-icons.mjs'
import { compoundMembers, galleryTitles, jsxTags, literalAttributes, registrySlots, registrySymbols } from './lib/registry-symbols.mjs'

const reference = JSON.parse(readFileSync(new URL('../test/fixtures/react-registry.json', import.meta.url), 'utf8'))
const modules = new Map()
const slots = new Map()
for (const entry of listBuiltinComponentNames()) {
  for (const { relativePath, content } of renderComponentFiles(entry, DEFAULT_CONFIG)) {
    // A private helper can share the public entry's basename.
    if (relativePath.startsWith(DEFAULT_CONFIG.libDir + '/primitives/')) continue
    const id = relativePath.split('/').pop().replace(/\.tsx?$/, '')
    if (modules.has(id)) throw new Error(`Duplicate public module ${id} in ${relativePath}`)
    modules.set(id, registrySymbols(relativePath, content))
    slots.set(id, new Set(registrySlots(relativePath, content)))
  }
}
const blocks = new Set(listBuiltinBlockNames())
const missing = []
const publicIndex = JSON.parse(readFileSync(new URL('../apps/v4/public/r/index.json', import.meta.url), 'utf8'))
for (const [source, entries] of [['website', publicIndex], ['CLI', await getShadcnRegistryIndex()]]) {
  const index = new Map(entries.map(item => [item.name, item]))
  if (index.size !== entries.length) missing.push(`Duplicate names in the ${source} index`)
  for (const [name, type] of Object.entries(reference.publicIndex)) {
    const item = index.get(name)
    if (item?.type !== type || item.manifest !== `fict/${name}.json`) {
      missing.push(`Expected ${type} entry ${name} in the ${source} index`)
    }
  }
}
// The parity job builds the CLI but does not require a workspace build of
// the primitives. The tarball job also imports those compiled entry points.
for (const [name, { values, types, members }] of Object.entries(reference.packageExports)) {
  if (!name.startsWith('@shadcn/react/')) {
    const api = await import('@fictjs/' + name)
    for (const key of values) if (!Object.hasOwn(api, key)) missing.push(`Missing ${name}.${key}`)
    continue
  }
  const file = name.split('/').pop() + '.tsx'
  const code = readFileSync(new URL('../packages/primitives/src/' + file, import.meta.url), 'utf8')
  const declarations = registrySymbols(file, code)
  for (const key of [...values, ...types]) if (!declarations.has(key)) missing.push(`Missing ${name}.${key}`)
  for (const [group, parts] of Object.entries(members)) {
    const actual = compoundMembers(file, code, group)
    for (const part of parts) if (!actual.includes(part)) missing.push(`Missing ${group}.${part}`)
  }
}
for (const [id, names] of Object.entries(reference.modules)) {
  const found = modules.get(id)
  if (!found) missing.push(`Missing module ${id}`)
  else for (const name of names) if (!found.has(name)) missing.push(`Missing export ${id}.${name}`)
}
for (const [id, names] of Object.entries(reference.slots)) {
  for (const name of names) if (!slots.get(id)?.has(name)) missing.push(`Missing slot ${id}[data-slot=${name}]`)
}
for (const name of [...reference.blocks, ...reference.legacyBlocks, ...reference.charts]) if (!blocks.has(name)) missing.push(`Missing block ${name}`)
const { cards } = JSON.parse(readFileSync(new URL('../src/registry/builtin/chart-content.json', import.meta.url), 'utf8'))
for (const name of reference.charts) {
  const source = new URL(`../apps/v4/public/r/fict/${name}.json`, import.meta.url)
  const card = cards[name]
  if (!existsSync(source) || !card) {
    missing.push(`Missing chart recipe ${name}`)
    continue
  }
  const item = JSON.parse(readFileSync(source, 'utf8'))
  const content = item.files?.find(file => file.path.endsWith('/' + name + '.tsx'))?.content
  if (item.name !== name || item.type !== 'registry:block' || item.description !== card.description ||
      !content?.includes(`<CardTitle>${card.title}</CardTitle>`) ||
      !content.includes(`<CardDescription>${card.subtitle}</CardDescription>`)) {
    missing.push(`Chart card differs for ${name}`)
  }
}
const home = new URL('../apps/v4/preview/scaffold/src/home-cards.tsx', import.meta.url)
const homeTags = jsxTags(home.pathname, readFileSync(home, 'utf8'))
for (const name of reference.homeCards) {
  if (!homeTags.has(name)) missing.push(`Missing home card ${name}`)
}
for (const slug of reference.showcases) {
  const name = slug + '-01'
  if (!blocks.has(name)) missing.push(`Missing showcase block ${name}`)
  const source = new URL(`../apps/v4/public/r/fict/${name}.json`, import.meta.url)
  if (!existsSync(source)) {
    missing.push(`Missing showcase registry item ${name}`)
    continue
  }
  const item = JSON.parse(readFileSync(source, 'utf8'))
  const entry = item.files?.find(file => file.path.endsWith('/' + name + '.tsx'))
  if (item.type !== 'registry:block' || item.name !== name || !entry?.content) {
    missing.push(`Invalid showcase ${name}`)
  } else if (reference.showcaseData[slug]) {
    const file = item.files.find(file => file.path.endsWith('/' + name + '-data.ts'))
    if (!file?.content) {
      missing.push(`Missing data file for ${name}`)
      continue
    }
    for (const [key, expected] of Object.entries(reference.showcaseData[slug])) {
      const actual = rowSnapshot(staticRows(file.path, file.content, key))
      if (actual.sha256 !== expected.sha256 || actual.count !== expected.count) {
        missing.push(`Different rows in ${name}.${key} (expected ${expected.count}, found ${actual.count})`)
      }
    }
  } else if (slug === 'rtl') {
    const cases = literalAttributes(entry.path, entry.content, 'data-example')
    for (const id of reference.rtlGallery) {
      if (!cases.includes(id)) missing.push(`Missing RTL gallery example ${id}`)
    }
  }
}
const examples = new Set([...reference.registryExamples, ...reference.docsExamples])
for (const name of examples) {
  const source = new URL(`../apps/v4/public/r/fict/${name}.json`, import.meta.url)
  if (!existsSync(source)) missing.push(`Missing example ${name}`)
  else {
    const data = JSON.parse(readFileSync(source, 'utf8'))
    if (data.type !== 'registry:example' || data.name !== name || !data.files?.[0]?.content) {
      missing.push(`Invalid example ${name}`)
    } else if (reference.galleries[name]) {
      const titles = galleryTitles(name + '.tsx', data.files[0].content)
      for (const title of reference.galleries[name]) {
        if (!titles.includes(title)) missing.push(`Missing gallery case ${name} > ${title}`)
      }
    }
  }
}
const catalog = JSON.parse(readFileSync(new URL('../apps/v4/public/r/icons/index.json', import.meta.url), 'utf8'))
for (const [name, keys] of Object.entries(reference.galleryIcons)) {
  const source = new URL(`../apps/v4/public/r/fict/${name}.json`, import.meta.url)
  const item = JSON.parse(readFileSync(source, 'utf8'))
  const used = renderedIconKeys(name + '.tsx', item.files[0].content, catalog)
  for (const key of keys) if (!used.has(key)) missing.push(`Missing icon in ${name}: ${key}`)
}
// The Fict date controls own the inline chevrons and calendar buttons shown
// in React's date examples. Only count icons when that control is rendered.
const controls = new Map()
for (const [slug, exported] of [['calendar', 'Calendar'], ['date-picker', 'DatePicker'], ['date-input', 'DateInput']]) {
  const item = JSON.parse(readFileSync(new URL(`../apps/v4/public/r/fict/${slug}.json`, import.meta.url), 'utf8'))
  const component = item.files.find(file => file.path.endsWith('/' + slug + '.tsx'))
  controls.set(`@/components/ui/${slug}#${exported}`, renderedIconKeys(component.path, component.content, catalog))
}
for (const [name, icons] of Object.entries(reference.docsIcons)) {
  const source = new URL(`../apps/v4/public/r/fict/${name}.json`, import.meta.url)
  if (!existsSync(source)) continue
  const item = JSON.parse(readFileSync(source, 'utf8'))
  const used = documentIconNames(renderedIconKeys(name + '.tsx', item.files[0].content, catalog, controls))
  for (const icon of icons) if (!used.has(icon)) missing.push(`Missing documentation icon in ${name}: ${icon}`)
}
const themes = new Set(listBuiltinThemeNames())
for (const palette of reference.palettes) if (!themes.has('theme-v4-' + palette)) missing.push(`Missing palette ${palette}`)
for (const name of reference.themes) if (!themes.has(name)) missing.push(`Missing theme ${name}`)
stdout.write(`shadcn-ui/ui@${reference.revision} • ${Object.keys(reference.publicIndex).length} public registry entries, ${Object.keys(reference.modules).length} modules, ${Object.values(reference.modules).flat().length} named exports, ${Object.values(reference.slots).flat().length} slots, ${reference.blocks.length + reference.legacyBlocks.length} blocks, ${reference.charts.length} charts, ${reference.themes.length} legacy themes, ${reference.palettes.length} v4 palettes, ${examples.size} examples, ${Object.values(reference.galleries).flat().length} cases in ${Object.keys(reference.galleries).length} galleries, ${Object.values(reference.galleryIcons).flat().length} gallery icon mappings, ${Object.values(reference.docsIcons).flat().length} documentation icons, ${reference.showcases.length} featured apps, ${reference.homeCards.length} home cards and ${reference.rtlGallery.length} RTL cases, ${Object.keys(reference.packageExports).length} public package entry points\n`)
for (const message of missing) stdout.write(message + '\n')
if (missing.length && argv.includes('--check')) throw new Error(`${missing.length} registry differences`)
