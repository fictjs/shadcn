import { iconLibraries, type IconLibraryName } from '../../packages/icons/src/templates'
import catalog from '../../packages/icons/src/catalog-names.json'
import names from '../../packages/icons/src/glyph-names.json'
import { parseSource, walk, editSource, type Edit } from '../../packages/registry/src/syntax'

const glyphs = Object.entries({ ...names, ...catalog })

/** Resolve static registry placeholders to the same named Fict glyphs as the installer. */
export function transformIcons(source: string, { iconLibrary, file = 'source.tsx', dedicatedImport }: {
  iconLibrary: IconLibraryName
  file?: string
  dedicatedImport?: boolean
}): string {
  if (!source.includes('IconPlaceholder') || !Object.hasOwn(iconLibraries, iconLibrary)) return source
  const { program } = parseSource(source, file)
  const imported = program.body.find(node => node.type === 'ImportDeclaration' &&
    (!dedicatedImport || node.source.value.endsWith('/icon-placeholder')) &&
    node.specifiers.some(spec => spec.type === 'ImportSpecifier' && spec.imported.type === 'Identifier' &&
      spec.imported.name === 'IconPlaceholder'))
  if (imported?.type !== 'ImportDeclaration' || imported.specifiers.length !== 1) return source
  const tag = imported.specifiers[0].local.name
  const used = new Set<string>()
  let unresolved = false
  walk(program, node => {
    if (node.type === 'Identifier' || node.type === 'JSXIdentifier') used.add(node.name)
    if (node.type === 'Identifier' && node.name === tag && (node.start! < imported.start! || node.end! > imported.end!)) {
      unresolved = true
    }
  })
  if (unresolved) return source

  const bindings = new Map<string, string>()
  const edits: Edit[] = []
  walk(program, node => {
    if (node.type !== 'JSXOpeningElement' || node.name.type !== 'JSXIdentifier' || node.name.name !== tag) return
    const providers = new Map<IconLibraryName, string>()
    for (const attr of node.attributes) {
      if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier' ||
          (!Object.hasOwn(iconLibraries, attr.name.name) && attr.name.name !== 'radix')) continue
      const value = attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : attr.value
      if (value?.type !== 'StringLiteral') { unresolved = true; return }
      if (attr.name.name !== 'radix') providers.set(attr.name.name as IconLibraryName, value.value)
      let start = attr.start!
      while (start > node.name.end! && /\s/.test(source[start - 1])) start--
      edits.push({ start, end: attr.end!, text: '' })
    }
    const candidates = glyphs.filter(([, row]) => [...providers].every(([library, name]) => row[library] === name))
    const glyph = (candidates.find(([name]) => name === providers.get('lucide')) ?? candidates[0])?.[0]
    if (!node.selfClosing || !providers.size || !glyph) { unresolved = true; return }
    let local = bindings.get(glyph)
    if (!local) {
      local = glyph
      while (used.has(local)) local = 'Fict' + local
      used.add(local)
      bindings.set(glyph, local)
    }
    edits.push({ start: node.name.start!, end: node.name.end!, text: local })
  })
  // Keep the original import and every use together when a custom glyph,
  // dynamic name or wrapper component needs manual resolution.
  if (!bindings.size || unresolved) return source
  const specifiers = [...bindings].map(([name, local]) => name === local ? name : name + ' as ' + local)
  const text = `import { ${specifiers.join(', ')} } from '${iconLibraries[iconLibrary].export}'`
  edits.push({ start: imported.start!, end: imported.end!, text: text + (source[imported.end! - 1] === ';' ? ';' : '') })
  return editSource(source, edits)
}
