// Run against a trusted, dependency-installed apps/v4 checkout. Only the importer
// uses the reference renderer. All emitted glyphs use Fict's JSX runtime.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { argv, stdout } from 'node:process'
import { pathToFileURL } from 'node:url'
import { docsIconEquivalents } from './lib/docs-icon-equivalents.mjs'
import { iconKey, referenceIconRows } from './lib/gallery-icons.mjs'

if (!argv[2]) throw new Error('Pass the local shadcn-ui/ui checkout.')
const app = path.resolve(argv[2], 'apps/v4')
const requireFromUi = createRequire(path.join(app, 'package.json'))
const { createElement } = requireFromUi('react')
const { renderToStaticMarkup } = requireFromUi('react-dom/server')
const folder = path.join(app, 'registry/bases/radix/ui')
const target = path.resolve(import.meta.dirname, '../packages/icons')
const glyphs = path.join(target, 'src/glyphs')
const catalog = path.join(target, 'src/catalog')
const licenses = path.join(target, 'LICENSES')
for (const dir of [glyphs, catalog, licenses]) mkdirSync(dir, { recursive: true })

const libraries = {
  lucide: ['lucide-react', '0.474.0'],
  tabler: ['@tabler/icons-react', '3.34.1'],
  phosphor: ['@phosphor-icons/react', '2.1.10'],
  remixicon: ['@remixicon/react', '4.7.0'],
  hugeicons: ['@hugeicons/core-free-icons', '1.2.1'],
}

const names = new Map()
let uses = 0
for (const file of readdirSync(folder).filter(name => name.endsWith('.tsx')).sort()) {
  const source = readFileSync(path.join(folder, file), 'utf8')
  for (const [tag] of source.matchAll(/<IconPlaceholder\b[\s\S]*?\/>/g)) {
    const row = Object.fromEntries(Object.keys(libraries).map(library => {
      const icon = tag.match(new RegExp(library + '="(\\w+)"'))?.[1]
      if (!icon) throw new Error(`Missing ${library} in ${file}`)
      return [library, icon]
    }))
    // The calendar and select arrows have their own provider-specific shapes.
    const name = file === 'calendar.tsx' ? 'Calendar' + row.lucide
      : row.tabler === 'IconSelector' ? 'SelectorIcon' : row.lucide
    if (names.has(name)) assert.deepEqual(names.get(name), row)
    names.set(name, row)
    uses++
  }
}

// Five legacy rows only specify Lucide and Radix. Supply equivalents for
// the other four Fict providers. Keep the component aliases stable where the
// same Lucide glyph was paired with a different shape in the public catalog.
const legacy = {
  ArrowUpDown: ['IconArrowsUpDown', 'ArrowsDownUpIcon', 'RiArrowUpDownLine', 'ArrowUpDownIcon'],
  BellRing: ['IconBellRinging', 'BellRingingIcon', 'RiNotification3Line', 'Notification02Icon'],
  Circle: ['IconCircle', 'CircleIcon', 'RiCircleLine', 'CircleIcon'],
  MailOpen: ['IconMailOpened', 'EnvelopeOpenIcon', 'RiMailOpenLine', 'MailOpenIcon'],
  Slash: ['IconSlash', 'LineSegmentIcon', 'RiSlashCommands2', 'LinerIcon'],
}
const additional = new Map()
const reference = JSON.parse(readFileSync(path.join(app, 'public/r/icons/index.json'), 'utf8'))
for (const [name, input] of Object.entries(reference)) {
  assert.match(name, /^[A-Z]\w*$/)
  const row = Object.fromEntries(Object.keys(libraries).map((key, i) => {
    const id = input[key] ?? legacy[name]?.[i - 1]
    assert.match(id, /^[A-Z]\w*$/)
    return [key, id]
  }))
  if (names.has(name) && Object.keys(libraries).every(key => names.get(name)[key] === row[key])) continue
  const alias = names.has(name) ? 'Registry' + name : name
  assert.ok(!names.has(alias) && !additional.has(alias))
  additional.set(alias, row)
}

// The public registry is only one mapping per name. Galleries and blocks
// also use specialized variants (e.g. a different arrow for a provider).
// Preserve the existing public names, adding aliases for distinct tuples.
const mapped = new Set([...names.values(), ...additional.values()].map(iconKey))
const variants = new Map()

for (const base of ['radix', 'base', 'aria', 'ui-sdk']) {
  const dir = path.join(app, 'registry/bases', base)
  for (const file of readdirSync(dir, { recursive: true }).filter(name => name.endsWith('.tsx'))) {
    const source = readFileSync(path.join(dir, file), 'utf8')
    for (const row of referenceIconRows(file, source)) {
      const key = iconKey(row)
      if (!mapped.has(key)) variants.set(key, row)
    }
  }
}
for (const key of [...variants.keys()].sort()) {
  const row = variants.get(key)
  let name = row.lucide
  let index = 0
  while (names.has(name) || additional.has(name)) {
    index++
    name = 'Example' + row.lucide + (index === 1 ? '' : index)
  }
  additional.set(name, row)
}

// Keep the Create button demo and the Fict date input controls independent
// of the larger example catalog.
for (const key of ['ArrowUpIcon', 'CalendarIcon']) {
  assert.ok(additional.has(key))
  names.set(key, additional.get(key))
  additional.delete(key)
}

// Cover direct imports too. These sources predate the IconPlaceholder
// contract, or deliberately demonstrate a provider-specific icon.
for (const [lucide, [tabler, phosphor, remixicon, hugeicons]] of Object.entries(docsIconEquivalents)) {
  assert.ok(!names.has(lucide) && !additional.has(lucide), 'Review redundant mapping ' + lucide)
  additional.set(lucide, { lucide, tabler, phosphor, remixicon, hugeicons })
}
const normalize = name => name.replace(/Icon$/, '')
const allRows = [...additional.values(), ...names.values()]
const covered = new Set(allRows.map(row => normalize(row.lucide)))
const tabler = new Set(allRows.map(row => row.tabler))
function checkProviderImports(file, code) {
  for (const [, imports, provider] of code.matchAll(/import\s*\{([^{}]+)\}\s*from\s*['"](lucide-react|@tabler\/icons-react)['"]/g)) {
    for (const entry of imports.split(',')) {
      const [name] = entry.trim().split(/\s+/)
      if (!name || ['type', 'LucideIcon', 'Icon', 'icons'].includes(name)) continue
      assert.ok(provider === 'lucide-react' ? covered.has(normalize(name)) : tabler.has(name), `Missing equivalent for ${name} from ${file}`)
    }
  }
}
for (const directory of [
  'examples/radix', 'examples/base', 'examples/aria', 'examples/ui-sdk',
  'registry/new-york-v4/examples', 'registry/new-york-v4/blocks', 'registry/new-york-v4/charts',
  'registry/new-york-v4/ui', 'app/(app)/examples',
]) {
  const root = path.join(app, directory)
  for (const file of readdirSync(root, { recursive: true })) {
    if (file.endsWith('.tsx') && !path.basename(file).startsWith('_')) {
      checkProviderImports(file, readFileSync(path.join(root, file), 'utf8'))
    }
  }
}
for (const style of ['default', 'new-york']) {
  const root = path.join(app, 'public/r/styles', style)
  for (const file of readdirSync(root).filter(name => name.endsWith('.json'))) {
    for (const source of JSON.parse(readFileSync(path.join(root, file), 'utf8')).files ?? []) {
      if (source.content) checkProviderImports(file, source.content)
    }
  }
}

// Parse only the simple path geometry used by these controls. Never embed raw SVG.
function attributes(input) {
  const values = {}
  const rest = input.replace(/ ([\w-]+)="([^"]*)"/g, (_, key, value) => {
    if (!/^(?:xmlns|width|height|class|viewBox|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|d|cx|cy|r|x|y|rx|ry|x1|x2|y1|y2|points)$/.test(key)) {
      throw new Error(`Unexpected attribute ${key}`)
    }
    if (/url\(|[<>&]/.test(value)) throw new Error('Unexpected SVG value')
    values[key] = value
    return ''
  })
  assert.equal(rest, '')
  return values
}

function geometry(svg) {
  const [, attributesText, children] = svg.match(/^<svg([^>]*)>(.+)<\/svg>$/)
  const root = attributes(attributesText)
  for (const key of ['xmlns', 'width', 'height', 'class']) delete root[key]
  const shapes = []
  const rest = children.replace(/<(path|rect|circle|line|polyline|ellipse)([^>]*)><\/\1>/g, (_, name, data) => {
    shapes.push([name, attributes(data)])
    return ''
  })
  assert.equal(rest, '')
  assert.ok(shapes.length)
  return [root, shapes]
}

for (const [library, [pkg, version]] of Object.entries(libraries)) {
  const root = path.join(app, 'node_modules', pkg)
  const info = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
  assert.equal(info.version, version, 'Check the reference icon package before updating its snapshot.')
  const entry = library === 'phosphor' ? info.exports['./dist/ssr'].import : info.module ?? info.main
  const icons = await import(pathToFileURL(path.resolve(root, entry)).href)
  // Controls only need the small glyph set. The catalog is opt-in.
  for (const [destination, entries] of [[glyphs, names], [catalog, additional]]) {
    const output = [`// Generated from ${pkg}@${version} by scripts/snapshot-react-icons.mjs.`]
    if (library === 'hugeicons') {
      // Consume the official data directly, retaining the alias names from each placeholder.
      const imports = [...new Set([...entries.values()].map(row => row[library]))].sort()
      for (const name of imports) assert.ok(icons[name], name)
      output.push(`import { ${imports.map(name => name + ' as Shape' + name).join(', ')} } from '${pkg}'`)
    } else {
      const license = library === 'remixicon'
        ? 'Remix Icon by Remix Design. SVG geometry adapted for Fict.\n' +
          readFileSync(path.join(import.meta.dirname, '../node_modules/typescript/LICENSE.txt'), 'utf8')
        : readFileSync(path.join(root, 'LICENSE'), 'utf8')
      const notice = license.replace(/\r\n/g, '\n').trim().replace(/[ \t]+$/gm, '')
      output.push('/*!\n' + notice + '\n*/')
      writeFileSync(path.join(licenses, library + '.txt'), notice + '\n')
    }
    output.push("import { createGlyph } from '../glyph'", '')
    if (destination === catalog) output.push(`export * from '../glyphs/${library}'`, '')
    const emitted = new Map()
    for (const [name, row] of entries) {
      const id = row[library]
      if (destination === catalog && emitted.has(id)) {
        output.push(`export const ${name} = ${emitted.get(id)}`)
        continue
      }
      emitted.set(id, name)
      assert.ok(icons[id], id)
      const data = library === 'hugeicons'
        ? `{ viewBox: '0 0 24 24', fill: 'none' }, Shape${id}`
        : geometry(renderToStaticMarkup(createElement(icons[id]))).map(value => JSON.stringify(value)).join(', ')
      output.push(`export const ${name} = /* @__PURE__ */ createGlyph('${library}', '${id}', ${data})`)
    }
    writeFileSync(path.join(destination, library + '.ts'), output.join('\n') + '\n')
  }
}
writeFileSync(path.join(target, 'src/glyph-names.json'), JSON.stringify(Object.fromEntries(names), null, 2) + '\n')
writeFileSync(path.join(target, 'src/catalog-names.json'), JSON.stringify(Object.fromEntries(additional), null, 2) + '\n')
stdout.write(`Mapped ${Object.keys(reference).length} registry icons, ${uses} component uses, ${variants.size} gallery variants and ${Object.keys(docsIconEquivalents).length} direct-import equivalents to ${names.size + additional.size} names in ${Object.keys(libraries).length} libraries.\n`)
