import { z } from 'zod'
import fs from 'node:fs'
import { copyExamples, copyRegistryMetadata } from './lib/copy-examples.mjs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { stdout } from 'node:process'
import { fileURLToPath } from 'node:url'

import {
  extractFictPackageDependencies,
  extractFictRegistryDependencies,
  extractFictRegistryExports,
  loadFictExampleSource,
  validateFictRegistryImports,
} from './lib/fict-example-source.mjs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distEntryPath = path.join(rootDir, 'dist/index.js')
const outputRoot = path.join(rootDir, 'apps/v4/public/r/fict')
const previewCatalogPath = path.join(rootDir, 'apps/v4/content/docs/components/fict/preview-catalog.json')
const exampleSourceRoot = path.join(rootDir, 'apps/v4/content/examples/fict')

if (!fs.existsSync(distEntryPath)) {
  throw new Error('dist/index.js not found. Run `pnpm build` before generating the website registry.')
}

const registry = await import(distEntryPath)
const api = await import('../dist/registry.js')
const { defaultPresets } = await import('../dist/preset.js')
const { configJsonSchema, registriesSchema, iconsSchema, registrySchema, registryIndexSchema, registryItemSchema } = await import('../dist/schema.js')
const config = {
  ...registry.DEFAULT_CONFIG,
  aliases: { base: '@' },
}

const entries = [
  ...registry.listBuiltinComponentNames().map(name => registry.getBuiltinComponent(name)),
  ...registry.listBuiltinBlockNames().map(name => registry.getBuiltinBlock(name)),
  ...registry.builtinRegistryFonts,
  ...registry.listBuiltinThemeNames().map(name => registry.getBuiltinTheme(name)),
].filter(Boolean)
const previewCatalog = fs.existsSync(previewCatalogPath)
  ? JSON.parse(fs.readFileSync(previewCatalogPath, 'utf8'))
  : {}
const entriesByName = new Map(entries.map(entry => [entry.name, entry]))
const registryExports = new Map(
  entries
    .filter(entry => entry.type === 'ui-component')
    .map(entry => [
      entry.name,
      extractFictRegistryExports(
        registry.renderRegistryEntryFiles(entry, config)[0].content,
      ),
    ]),
)

fs.rmSync(outputRoot, { recursive: true, force: true })

const manifests = new Map()
for (const entry of entries) {
  const payload = registry.renderRegistryManifest(entry, config)
  manifests.set(entry.name, payload)
  const outputPath = path.join(outputRoot, `${entry.name}.json`)
  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}

// The site installs dependencies in isolation. Keep a deterministic copy
// of the CLI's scaffold next to its preview runner so CI needs no workspace.
const scaffold = fs.mkdtempSync(path.join(tmpdir(), 'fictcn-site-'))
try {
  fs.writeFileSync(path.join(scaffold, 'package.json'), '{"private":true,"type":"module"}')
  await registry.runInit({ cwd: scaffold, skipInstall: true })
  for (const name of ['src/lib/cn.ts', 'src/lib/variants.ts', config.css, config.tailwindConfig]) {
    const filename = path.join(rootDir, 'apps/v4/preview/scaffold', name)
    fs.mkdirSync(path.dirname(filename), { recursive: true })
    fs.copyFileSync(path.join(scaffold, name), filename)
  }
} finally {
  fs.rmSync(scaffold, { recursive: true, force: true })
}

const exampleIndex = []
const previews = new Map()
for (const [componentName, previewNames] of Object.entries(previewCatalog)) {
  for (const previewName of previewNames) {
    if (!previews.has(previewName)) previews.set(previewName, componentName)
  }
}

for (const [previewName, componentName] of previews) {
    const content = loadFictExampleSource({
      exampleRoot: exampleSourceRoot,
      componentName,
      previewName,
    })
    if (!content) {
      throw new Error(`Missing curated Fict example source for ${componentName}/${previewName}.`)
    }
    validateFictRegistryImports(content, registryExports, `${componentName}/${previewName}`)
    const entry = entriesByName.get(componentName)
    const target = `src/examples/${previewName}.tsx`
    const payload = {
      $schema: api.registryItemSchemaUrl,
      name: previewName,
      type: 'registry:example',
      description: `${entry?.description ?? componentName} example for Fict`,
      dependencies: extractFictPackageDependencies(content),
      registryDependencies: extractFictRegistryDependencies(content),
      files: [{ path: target, content, type: 'registry:page', target }],
    }
    if (entriesByName.has(previewName)) throw new Error(`Duplicate registry name: ${previewName}`)
    manifests.set(previewName, payload)
    exampleIndex.push({ name: previewName, type: payload.type, version: '0.7.0', description: payload.description })
    fs.writeFileSync(path.join(outputRoot, `${previewName}.json`), `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}

const index = entries.map(entry => ({
  name: entry.name,
  type: entry.registryType ?? entry.type,
  version: entry.version,
  subtype: entry.files[0]?.path.startsWith('{{libDir}}/hooks/') ? 'hook'
    : entry.files[0]?.path.startsWith('{{libDir}}/') ? 'lib' : undefined,
  description: entry.description,
}))
index.push(...exampleIndex.sort((a, b) => a.name.localeCompare(b.name, 'en')))
fs.writeFileSync(path.join(outputRoot, 'index.json'), `${JSON.stringify(index, null, 2)}\n`, 'utf8')

// The generic directory and the CLI-specific index address identical files.
// Keep one copy of each source and use the standard, source-free catalog for
// consumers that resolve the {name} placeholder with "registry".
const homepage = api.siteUrl
const catalog = api.createRegistryCatalog(registrySchema.parse({
  name: '@fict', homepage,
  items: index.map(({ name, version }) => ({ ...manifests.get(name), version })),
}))
const compact = items => '[\n' + items.map(item => '  ' + JSON.stringify(item)).join(',\n') + '\n]'
const { items, ...metadata } = catalog
fs.writeFileSync(path.join(outputRoot, 'registry.json'),
  JSON.stringify(metadata, null, 2).slice(0, -2) + ',\n  "items": ' + compact(items) + '\n}\n')
const directoryIndex = items.map(item => ({
  name: item.name, type: item.type, version: item.version, title: item.title, description: item.description,
  ...(item.type === 'registry:font' && { font: item.font }),
  ...(item.registryDependencies?.length && { registryDependencies: item.registryDependencies }),
  manifest: 'fict/' + item.name + '.json',
}))
registryIndexSchema.parse(directoryIndex)
fs.writeFileSync(path.join(outputRoot, '../index.json'), compact(directoryIndex) + '\n')
const directory = registriesSchema.parse(api.registryDirectory)
const writeJson = (name, data) =>
  fs.writeFileSync(path.join(outputRoot, '..', name + '.json'), JSON.stringify(data, null, 2) + '\n')
writeJson('registries', directory)
writeJson('styles/index', await registry.getRegistryStyles())
writeJson('registries-legacy', Object.fromEntries(directory.map(({ name, url }) => [name, url])))
writeJson('config', configJsonSchema.parse({
  presets: Object.entries(defaultPresets).map(([name, preset]) => ({ name, base: 'fict', ...preset })),
}))
const iconNames = name => JSON.parse(fs.readFileSync(path.join(rootDir, 'packages/icons/src/' + name + '-names.json'), 'utf8'))
writeJson('icons/index', iconsSchema.parse({ ...iconNames('glyph'), ...iconNames('catalog') }))

// Expose the schemas of this CLI build. Include fragments and full catalogs
// both validate, while a root with neither items nor include is invalid.
const schemaOptions = { io: 'input', target: 'draft-7', reused: 'ref' }
writeJson('../schema/registry-item', {
  ...z.toJSONSchema(registryItemSchema, schemaOptions), $id: api.registryItemSchemaUrl,
})
writeJson('../schema/registry', {
  ...z.toJSONSchema(registrySchema, schemaOptions), $id: api.registrySchemaUrl,
  anyOf: [{ required: ['items'] }, { required: ['include'] }],
})
for (const [file, url] of [['fictcn', 'schema.json'], ['fictcn-lock', 'schema/fictcn-lock.json']]) {
  fs.copyFileSync(path.join(rootDir, 'schemas', file + '.schema.json'), path.join(rootDir, 'apps/v4/public', url))
}

// The browser only needs identifiers to render the Create picker. Keep source
// files and package metadata in the separately loaded registry.
const picker = { component: [], example: [], block: [], chart: [], theme: [] }
for (const { name, type } of index) {
  if (type === 'ui-component') picker.component.push(name)
  if (type === 'registry:example') picker.example.push(name)
  if (type === 'block') picker[name.startsWith('chart-') ? 'chart' : 'block'].push(name)
  if (type === 'theme' && name !== 'init') picker.theme.push(name)
}
fs.writeFileSync(path.join(rootDir, 'apps/v4/registry/create-items.json'), `${JSON.stringify(picker, null, 2)}\n`, 'utf8')

await Promise.all([copyExamples(rootDir), copyRegistryMetadata(rootDir)])

stdout.write(`Generated ${entries.length} registry entries and ${previews.size} Fict examples in ${path.relative(rootDir, outputRoot)}\n`)
