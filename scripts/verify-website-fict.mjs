import assert from 'node:assert/strict'
import { missingUsageDependencies, validateFictExampleSource } from './lib/fict-example-source.mjs'
import { collectPreviewFiles } from '../apps/v4/scripts/preview-files.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { stdout } from 'node:process'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const docsRoot = path.join(rootDir, 'apps/v4/content/docs')
const registryRoot = path.join(rootDir, 'apps/v4/public/r/fict')
const legacyPublicRoot = path.join(rootDir, 'apps/v4/public/r/styles')
const siteSourceRoot = path.join(rootDir, 'apps/v4/src')
const registrySourceRoot = path.join(rootDir, 'apps/v4/registry')
const previewCatalogPath = path.join(docsRoot, 'components/fict/preview-catalog.json')

const forbiddenCode = [
  /from\s+["']react["']/,
  /import\s+\*\s+as\s+React/,
  /\bReact\./,
  /["']use client["']/,
  /from\s+["']radix-ui["']/,
  /npm install radix-ui/,
]

for (const filePath of walkFiles(docsRoot).filter(file => file.endsWith('.mdx'))) {
  assertFictSource(filePath)
}
for (const filePath of walkFiles(registryRoot).filter(file => file.endsWith('.json'))) {
  assertFictSource(filePath)
}
for (const filePath of walkFiles(siteSourceRoot).filter(file => /\.[cm]?[jt]sx?$/.test(file))) {
  assertFictSource(filePath)
}

const legacyJson = walkFiles(legacyPublicRoot).filter(file => file.endsWith('.json'))
assert.deepEqual(legacyJson, [path.join(legacyPublicRoot, 'index.json')], 'Only the Fict style index belongs here.')
const styles = JSON.parse(fs.readFileSync(path.join(rootDir, 'packages/styles/src/catalog.json'), 'utf8'))
assert.deepEqual(JSON.parse(fs.readFileSync(legacyJson[0], 'utf8')),
  styles.map(({ name, title }) => ({ name, label: title })))

const allowedRegistrySources = new Set([
  '_legacy-base-colors.ts',
  '_legacy-colors.ts',
  '__blocks__.json',
  'create-items.json',
  'themes.ts',
])
for (const filePath of walkFiles(registrySourceRoot)) {
  const relativePath = path.relative(registrySourceRoot, filePath).replaceAll('\\', '/')
  assert.ok(allowedRegistrySources.has(relativePath), `Unexpected legacy website registry source: ${relativePath}`)
}

const previewNames = new Set()
const previewCatalog = JSON.parse(fs.readFileSync(previewCatalogPath, 'utf8'))
const familyRoot = path.dirname(previewCatalogPath)
const data = file => JSON.parse(fs.readFileSync(path.join(registryRoot, file + '.json'), 'utf8'))
const portable = data('registry')
const usageEntries = new Map(portable.items.map(entry => [entry.name, entry]))
const usageGaps = []
const { pages } = JSON.parse(fs.readFileSync(path.join(familyRoot, 'meta.json'), 'utf8'))
for (const page of pages) {
  const source = fs.readFileSync(path.join(familyRoot, page + '.mdx'), 'utf8')
  const usage = source.match(/## Usage\n\n```tsx\n([\s\S]*?)\n```/)?.[1]
  assert.doesNotMatch(source, /\n## Examples\n\s*(?:## |$)/, `Empty examples section in ${page}`)
  const [, reference, duplicate] = source.split(/^## API Reference$/m)
  assert.ok(reference?.split(/^## /m)[0].trim(), `Missing API reference in ${page}`)
  assert.equal(duplicate, undefined, `Duplicate API reference in ${page}`)
  assert.ok(usage, `Missing usage example in ${page}`)
  validateFictExampleSource(usage, page)
  // Manual installation is an alternative. It must not hide dependencies
  // absent from the CLI commands that a reader would copy for this page.
  const installation = source.split('## Usage')[0].replace(/<TabsContent value="manual">[\s\S]*?<\/TabsContent>/g, '')
  if (/^fictcn add /m.test(installation)) {
    assert.match(installation, /\(\/docs\/installation#set-up-fictcn\)/, `Missing CLI setup in ${page}`)
  }
  const items = [...installation.matchAll(/(?:^|`)(?:fictcn|npx @fictjs\/shadcn(?:@latest)?) add ([^\n`]+)/gm)]
    .flatMap(match => match[1].trim().split(/\s+/))
  const packages = [...installation.matchAll(/(?:^|`)npm install ([^\n`]+)/gm)]
    .flatMap(match => match[1].trim().split(/\s+/))
  const { registryDependencies, dependencies } = missingUsageDependencies(usage, usageEntries, items, packages)
  if (registryDependencies.length || dependencies.length) usageGaps.push([page, ...registryDependencies, ...dependencies])
  assert.match(usage, /^export default /m, `Usage must export a runnable component in ${page}`)
}
assert.deepEqual(usageGaps, [], 'Missing dependencies in Usage installation commands')
for (const [family, familyPreviewNames] of Object.entries(previewCatalog)) {
  assert.ok(pages.includes(family), `Missing navigation entry for ${family}`)
  assert.ok(Array.isArray(familyPreviewNames), `Invalid preview catalog entry for ${family}`)
  assert.equal(new Set(familyPreviewNames).size, familyPreviewNames.length, 'Duplicate preview in ' + family)
  for (const previewName of familyPreviewNames) {
    previewNames.add(previewName)
    const registryPath = path.join(registryRoot, `${previewName}.json`)
    assert.ok(fs.existsSync(registryPath), `Missing generated Fict source for catalog preview ${family}/${previewName}`)
  }
}
for (const filePath of walkFiles(docsRoot).filter(file => file.endsWith('.mdx'))) {
  const source = fs.readFileSync(filePath, 'utf8')
  for (const match of source.matchAll(/<ComponentPreview[\s\S]*?name="([^"]+)"[\s\S]*?\/>/g)) {
    assert.ok(previewNames.has(match[1]), `Documentation preview ${match[1]} is missing from the Fict preview catalog.`)
    previewNames.add(match[1])
    const registryPath = path.join(registryRoot, `${match[1]}.json`)
    assert.ok(fs.existsSync(registryPath), `Missing Fict source for documentation preview ${match[1]}`)
  }
}

const changelog = fs.readFileSync(path.join(docsRoot, '(root)/changelog.mdx'), 'utf8')
assert.match(changelog, /^## 0\.7\.1 \(2027-01-02\)$/m)
assert.match(changelog, /^## 0\.7\.0 \(2026-12-31\)$/m)
assert.match(changelog, /^## 0\.6\.0 \(2026-12-29\)$/m)
const staleRoutes = ['/docs/components/radix', '/docs/components/base']
for (const filePath of [...walkFiles(docsRoot), ...walkFiles(siteSourceRoot)]) {
  if (!/\.(?:mdx|[cm]?[jt]sx?)$/.test(filePath)) continue
  const source = fs.readFileSync(filePath, 'utf8')
  for (const route of staleRoutes) {
    assert.ok(!source.includes(route), `Stale React documentation route ${route} in ${path.relative(rootDir, filePath)}`)
  }
}

const registryIndex = JSON.parse(fs.readFileSync(path.join(registryRoot, 'index.json'), 'utf8'))
const entryTypes = new Map(registryIndex.map(({ name, type }) => [name, type]))
for (const file of walkFiles(docsRoot).filter(file => file.endsWith('.mdx'))) {
  const text = fs.readFileSync(file, 'utf8')
  // The doc header already renders the frontmatter title.
  assert.doesNotMatch(text.replace(/```[\s\S]*?```/g, ''), /^#\s/m, 'Duplicate top-level heading in ' + file)
  // Verify literal built-in arguments in CLI snippets. External namespaces,
  // local files, URLs and option values are tested by their own consumers.
  for (const [, command, args] of text.matchAll(/(?:^|`)(?:fictcn|(?:npx|pnpm dlx) @fictjs\/shadcn(?:@latest)?) (add|blocks add|theme apply) ([^\n`]+)/gm)) {
    for (const token of args.trim().split(/\s+/)) {
      if (token.startsWith('-')) break
      const name = token.replace(/^@(?:fict|shadcn)\//, '')
      if (!/^[\w/-]+$/.test(name)) continue
      const message = `${path.relative(rootDir, file)}: unknown ${command} target ${name}`
      assert.ok(entryTypes.has(name), message)
      if (command === 'blocks add') assert.equal(entryTypes.get(name), 'block', message)
      if (command === 'theme apply') assert.equal(entryTypes.get(name), 'theme', message)
    }
  }
}
const expectedRegistryFiles = new Set(['index.json', 'registry.json'])
assert.equal(portable.name, '@fict')
const publicSchema = name => data('../../schema/' + name)
assert.equal(portable.$schema, publicSchema('registry').$id)
const itemSchema = publicSchema('registry-item')
assert.equal(itemSchema.$id, portable.homepage + '/schema/registry-item.json')
for (const [file, url] of [['fictcn', 'schema'], ['fictcn-lock', 'schema/fictcn-lock']]) {
  const schema = data('../../' + url)
  assert.equal(schema.$id, portable.homepage + '/' + url + '.json')
  assert.deepEqual(schema, JSON.parse(fs.readFileSync(path.join(rootDir, 'schemas', file + '.schema.json'), 'utf8')))
}
assert.deepEqual(portable.items.map(item => item.name), registryIndex.map(item => item.name))
assert.ok(portable.items.every(item => item.files?.every(file => file.content === undefined)), 'Catalog contains source bytes')
assert.deepEqual(data('../index').map(entry => [entry.name, entry.type, entry.manifest]),
  portable.items.map(item => [item.name, item.type, 'fict/' + item.name + '.json']))
assert.deepEqual(data('../registries').map(registry => registry.name), ['@fict'])
assert.equal(data('../registries-legacy')['@fict'], portable.homepage + '/r/fict/{name}.json')
assert.ok(data('../config').presets.every(preset => preset.base === 'fict'))
assert.equal(Object.keys(data('../icons/index')).length, 357)
assert.ok(Object.values(data('../icons/index')).every(icons => Object.keys(icons).length === 5))
assert.deepEqual(
  registryIndex.filter(entry => entry.type === 'registry:example').map(entry => entry.name).sort(),
  [...previewNames].sort(),
  'The installable example index must match the website catalog.',
)
const previewEntries = new Map()
for (const entry of registryIndex) {
  expectedRegistryFiles.add(`${entry.name}.json`)
  const item = JSON.parse(fs.readFileSync(path.join(registryRoot, `${entry.name}.json`), 'utf8'))
  previewEntries.set(entry.name, item)
  assert.equal(item.$schema, itemSchema.$id, entry.name)
  if (entry.type === 'registry:example') assert.equal(item.type, 'registry:example', entry.name)
  if (entry.type === 'ui-component') {
    assert.equal(item.type, item.files[0].type, entry.name)
    const guide = fs.readFileSync(path.join(familyRoot, entry.name + '.mdx'), 'utf8')
    const sources = [...guide.matchAll(/<ComponentSource name="([^"]+)" path="([^"]+)"/g)]
    assert.deepEqual(sources.map(match => [match[1], match[2]]), item.files.map(file => [entry.name, file.path]),
      'Incomplete source list for ' + entry.name)
    for (const dependency of item.registryDependencies ?? []) {
      assert.ok(guide.includes('/docs/components/fict/' + dependency + ')'), 'Missing guide link for ' + dependency)
    }
  }
  for (const file of item.files) {
    const expected = file.path.startsWith('src/examples/') ? 'registry:page'
      : file.path.startsWith('src/lib/hooks/') ? 'registry:hook'
      : file.path.startsWith('src/lib/') ? 'registry:lib'
      : file.path.startsWith('src/components/blocks/') ? 'registry:component'
      : file.path.endsWith('.css') ? 'registry:style' : 'registry:ui'
    assert.equal(file.type, expected, `${entry.name} / ${file.path}`)
  }
}
const preview = collectPreviewFiles(previewEntries, previewCatalog)
for (const { name, type } of registryIndex) {
  const hasDemo = ['registry:example', 'block', 'ui-component'].includes(type)
  assert.equal(preview.targets.has(name), hasDemo, 'Wrong preview target for ' + name)
  for (const file of previewEntries.get(name).files) {
    assert.equal(preview.files.get(file.path), file.content, name)
  }
}
for (const previewName of previewNames) expectedRegistryFiles.add(`${previewName}.json`)
const actualRegistryFiles = walkFiles(registryRoot)
  .filter(file => file.endsWith('.json'))
  .map(file => path.relative(registryRoot, file).replaceAll('\\', '/'))
assert.deepEqual(actualRegistryFiles.sort(), Array.from(expectedRegistryFiles).sort(), 'Generated Fict registry file set is stale.')

stdout.write('Verified Fict-only website documentation and registry sources\n')

function assertFictSource(filePath) {
  const source = fs.readFileSync(filePath, 'utf8')
  for (const pattern of forbiddenCode) {
    assert.ok(!pattern.test(source), `React source pattern ${pattern} found in ${path.relative(rootDir, filePath)}`)
  }
}

function walkFiles(directoryPath) {
  if (!fs.existsSync(directoryPath)) return []
  const files = []
  for (const entry of fs.readdirSync(directoryPath, { withFileTypes: true })) {
    const entryPath = path.join(directoryPath, entry.name)
    if (entry.isDirectory()) files.push(...walkFiles(entryPath))
    else files.push(entryPath)
  }
  return files
}
