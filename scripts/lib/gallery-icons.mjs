import ts from 'typescript'

const providers = ['lucide', 'tabler', 'phosphor', 'remixicon', 'hugeicons']
export const iconKey = row => providers.map(library => row[library]).join('/')

// The preview grid stores the five IDs in a table instead of literal JSX
// attributes. Reject other dynamic expressions when updating the fixture.
export function referenceIconRows(file, code) {
  const rows = []
  function add(tag) {
    rows.push(Object.fromEntries(providers.map(library => {
      const id = tag.match(new RegExp('\\b' + library + '(?:=|:\\s*)"([A-Za-z]\\w*)"'))?.[1]
      if (!id) throw new Error(`Missing ${library} gallery icon in ${file}`)
      return [library, id]
    })))
  }
  for (const [tag] of code.matchAll(/<IconPlaceholder\b[\s\S]*?\/>/g)) {
    if (!tag.includes('lucide={icon.lucide}')) {
      add(tag)
      continue
    }
    const grid = code.match(/const PREVIEW_ICONS = \[([\s\S]*?)\n\]/)?.[1]
    if (!grid) throw new Error('Missing preview icon table in ' + file)
    for (const [item] of grid.matchAll(/\{[^{}]+\}/g)) add(item)
  }
  return rows
}

// Resolve local aliases while excluding type-only imports on both sides.
function importedValues(source, resolve) {
  const imports = new Map()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
    const clause = statement.importClause
    const bindings = clause?.namedBindings
    if (clause?.isTypeOnly || !bindings || !ts.isNamedImports(bindings)) continue
    for (const specifier of bindings.elements) {
      if (specifier.isTypeOnly) continue
      const key = (specifier.propertyName ?? specifier.name).text
      const value = resolve(statement.moduleSpecifier.text, key)
      if (value) imports.set(specifier.name.text, value)
    }
  }
  return imports
}

function lucideName(key) {
  return 'lucide:' + key.replace(/Icon$/, '')
}

// The documentation examples also use component values in data arrays and
// props, as well as direct JSX. Provider names come from the reference alone.
export function referenceDocumentIcons(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const imports = importedValues(source, (module, key) => {
    if (module === '@tabler/icons-react') return 'tabler:' + key
    if (module !== 'lucide-react' && module !== '@/registry/icons/__lucide__') return
    if (!['Icon', 'icons', 'LucideIcon'].includes(key)) return lucideName(key)
  })
  const used = new Set()
  function visit(node, parent) {
    if (ts.isImportDeclaration(node) || ts.isTypeNode(node)) return
    if (ts.isIdentifier(node) && imports.has(node.text)) {
      if (parent.name === node && (ts.isPropertyAccessExpression(parent) ||
        ts.isPropertyAssignment(parent) || ts.isJsxAttribute(parent))) return
      used.add(imports.get(node.text))
    }
    ts.forEachChild(node, child => visit(child, node))
  }
  if (imports.size) visit(source)
  return used
}

// Count glyphs only where they are rendered. Unused imports, hard-coded paths
// and text containing an icon name cannot satisfy an upstream mapping.
export function renderedIconKeys(file, code, catalog, controls = new Map()) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const imports = importedValues(source, (module, key) => {
    if (!/^@\/lib\/(?:example|component)-icons$/.test(module)) return controls.get(module + '#' + key)
    if (!Object.hasOwn(catalog, key)) throw new Error(`Unknown icon ${key} in ${file}`)
    return [iconKey(catalog[key])]
  })
  const keys = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const rendered = imports.get(node.tagName.getText(source))
      if (rendered) for (const key of rendered) keys.add(key)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return keys
}

export function documentIconNames(keys) {
  const names = new Set()
  for (const key of keys) {
    const [lucide, tabler] = key.split('/')
    names.add(lucideName(lucide))
    names.add('tabler:' + tabler)
  }
  return names
}
