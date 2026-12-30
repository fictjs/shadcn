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

// Count glyphs only where they are rendered. Unused imports, hard-coded paths
// and text containing an icon name cannot satisfy an upstream mapping.
export function renderedIconKeys(file, code, catalog) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const imports = new Map()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
    if (!/^@\/lib\/(?:example|component)-icons$/.test(statement.moduleSpecifier.text)) continue
    const bindings = statement.importClause?.namedBindings
    if (!bindings || !ts.isNamedImports(bindings)) continue
    for (const specifier of bindings.elements) {
      const key = (specifier.propertyName ?? specifier.name).text
      if (!Object.hasOwn(catalog, key)) throw new Error(`Unknown icon ${key} in ${file}`)
      imports.set(specifier.name.text, iconKey(catalog[key]))
    }
  }
  const keys = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const key = imports.get(node.tagName.getText(source))
      if (key) keys.add(key)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return keys
}
