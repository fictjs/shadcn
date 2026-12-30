import fs from 'node:fs'
import { materializePreviews } from '../apps/v4/scripts/preview-files.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distEntryPath = path.join(rootDir, 'dist/index.js')
const outputPath = path.join(rootDir, 'stories/registry-builtins.stories.jsx')
const runtimeRoot = path.join(rootDir, 'stories/generated/runtime')

if (!fs.existsSync(distEntryPath)) {
  throw new Error('dist/index.js not found. Run `pnpm build` before generating Storybook registry stories.')
}

const registryModule = await import(distEntryPath)
const componentNames = registryModule.listBuiltinComponentNames().sort((left, right) => left.localeCompare(right))
const blockNames = registryModule.listBuiltinBlockNames().sort((left, right) => left.localeCompare(right))
const themeNames = registryModule.listBuiltinThemeNames().sort((left, right) => left.localeCompare(right))

function toIdentifier(prefix, name, used) {
  const base = name
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

  let id = `${prefix}${base || 'Entry'}`
  if (/^[0-9]/.test(id)) {
    id = `_${id}`
  }

  if (!used.has(id)) {
    used.add(id)
    return id
  }

  let index = 2
  while (used.has(`${id}${index}`)) {
    index += 1
  }

  const uniqueId = `${id}${index}`
  used.add(uniqueId)
  return uniqueId
}

const catalog = JSON.parse(fs.readFileSync(path.join(rootDir, 'apps/v4/content/docs/components/fict/preview-catalog.json'), 'utf8'))
const fonts = registryModule.builtinRegistryFonts
const examples = registryModule.listBuiltinExampleNames()
const entries = new Map()

function writeFile(target, source) {
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, source)
}

function add(entry) {
  const item = registryModule.renderRegistryManifest(entry, registryModule.DEFAULT_CONFIG)
  if (entries.has(entry.name)) throw new Error('Duplicate story: ' + entry.name)
  entries.set(entry.name, { ...item, version: entry.version })
}

for (const name of componentNames) add(registryModule.getBuiltinComponent(name))
for (const name of blockNames) add(registryModule.getBuiltinBlock(name))
for (const name of themeNames) add(registryModule.getBuiltinTheme(name))
for (const font of fonts) add(font)
for (const name of examples) add(registryModule.getBuiltinExample(name))

fs.rmSync(runtimeRoot, { recursive: true, force: true })
writeFile(path.join(runtimeRoot, 'package.json'), '{"name":"storybook-consumer","private":true,"type":"module"}\n')
await registryModule.runInit({ cwd: runtimeRoot, skipInstall: true })
const css = path.join(runtimeRoot, registryModule.DEFAULT_CONFIG.css)
writeFile(css, fs.readFileSync(css, 'utf8').replace('@import "tailwindcss";', '@import "tailwindcss" source(none);'))
const targets = materializePreviews(runtimeRoot, entries, catalog)

// Put each story's code and component in the same lazy chunk. A nested block
// ID such as auth/login-form still resolves relative to its own generated file.
for (const item of entries.values()) {
  const target = targets.get(item.name)
  const modulePath = path.join(runtimeRoot, 'items', item.name + '.js')
  const specifier = path.relative(path.dirname(modulePath), path.join(runtimeRoot, target?.path ?? item.files[0].path))
    .replaceAll('\\', '/')
  // Loading the registry CSS directly would overwrite :root on every story
  // change. Import the face and scope the family to this story's specimen.
  const statement = item.type === 'registry:font'
    ? `import '${item.font.dependency}'`
    : target
    ? `export { ${target.component} as Demo } from '${specifier}'`
    : `import '${specifier}'`
  writeFile(modulePath, `${statement}\nexport const entry = ${JSON.stringify(item)}\n`)
}

function stories(title, groups, relativePath) {
  const ids = new Set()
  const lines = [
    `import { createRegistryStory } from '${relativePath}registry-runtime-preview'`,
    '',
    `export default { title: 'Fict Shadcn/${title}', parameters: { layout: 'fullscreen' } }`,
    '',
  ]
  for (const [kind, names] of Object.entries(groups)) {
    for (const name of names) {
      const id = toIdentifier(kind[0].toUpperCase() + kind.slice(1), name, ids)
      lines.push(`export const ${id} = createRegistryStory('${kind}', '${name}')`)
    }
  }
  return lines.join('\n') + '\n'
}

writeFile(outputPath, stories('Builtin Registry', { component: componentNames, block: blockNames, theme: themeNames, font: fonts.map(font => font.name) }, './'))

const groups = path.join(runtimeRoot, 'groups')
const covered = new Set()
for (const [family, ids] of Object.entries(catalog)) {
  // A few guides intentionally share examples. Give each one a single URL.
  const names = ids.filter(id => !covered.has(id))
  if (!names.length) continue
  for (const id of names) covered.add(id)
  const title = family.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join(' ')
  writeFile(path.join(groups, family + '.stories.jsx'), stories('Examples/' + title, { example: names }, '../../../'))
}
if (covered.size !== examples.length || examples.some(name => !covered.has(name))) {
  throw new Error('Storybook catalog and packaged example inventory disagree. Regenerate the registry before building.')
}
