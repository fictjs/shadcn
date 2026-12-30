import { walk, parseSource } from './syntax'

export { transformJsx, javascriptPath } from './javascript'

export type ImportMigration = 'cn' | 'radix'
export interface MigrationIssue {
  line: number
  module: string
  reason: string
}

export interface SourceMigration {
  content: string
  changes: number
  unsupported: MigrationIssue[]
}

const cnExports = new Set(['clsx', 'ClassArray', 'ClassDictionary', 'ClassValue'])
const joinExports = new Set(['twMerge', 'twJoin', 'ClassNameValue'])
const configExports = new Map([
  ['extendTailwindMerge', 'extendTailwindMerge'], ['createTailwindMerge', 'createTwMerge'],
  ['getDefaultConfig', 'defaultConfig'], ['fromTheme', 'fromTheme'], ['mergeConfigs', 'mergeConfigs'],
  ['validators', 'validators'], ['ConfigExtension', 'ConfigExtension'],
  ['DefaultClassGroupIds', 'DefaultClassGroupIds'], ['DefaultThemeGroupIds', 'DefaultThemeGroupIds'],
])

function replacement(module: string, imported: string) {
  if (module === 'clsx/lite' && ['default', 'clsx'].includes(imported)) return ['cn/lite', 'clsx']
  if (module === 'clsx') {
    if (imported === 'default') return ['cn', 'clsx']
    if (cnExports.has(imported)) return ['cn', imported]
  }
  if (module === 'tailwind-merge') {
    if (joinExports.has(imported)) return ['cn', imported]
    const name = configExports.get(imported)
    if (name) return ['cn/config', name]
  }
}

// Only packages re-exported as namespaces by @fictjs/radix-ui qualify.
// Unrelated @fictjs/* packages, e.g. runtime or server adapters, stay untouched.
export const radixModules = new Map([
  'accessible-icon', 'accordion', 'alert-dialog', 'aspect-ratio', 'avatar', 'checkbox', 'collapsible',
  'context-menu', 'dialog', 'direction', 'dropdown-menu', 'form', 'hover-card', 'label', 'menubar',
  'navigation-menu', 'one-time-password-field', 'password-toggle-field', 'popover', 'portal', 'progress',
  'radio-group', 'scroll-area', 'select', 'separator', 'slider', 'slot', 'switch', 'tabs', 'toast',
  'toggle', 'toggle-group', 'toolbar', 'tooltip', 'visually-hidden',
].map(name => {
  const prefix = name.endsWith('password-field') || name === 'password-toggle-field' ? 'unstable_' : ''
  return ['@fictjs/' + name, prefix + name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('')]
}))

export function transformRegistryImports(source: string, migration: ImportMigration, file = 'source.tsx'): SourceMigration {
  const { program, comments } = parseSource(source, file)
  const edits: { start: number; end: number; text: string }[] = []
  const unsupported: MigrationIssue[] = []
  const matches = (module: string) => migration === 'cn'
    ? ['cnfast', 'clsx', 'clsx/lite', 'tailwind-merge'].includes(module)
    : radixModules.has(module)

  // Dynamic and CommonJS loads return a module object. Replacing the
  // specifier alone would silently change which bindings its callers see.
  walk(program, node => {
    let target
    if (node.type === 'CallExpression' && (node.callee.type === 'Import' ||
      (node.callee.type === 'Identifier' && node.callee.name === 'require'))) {
      target = node.arguments[0]
    } else if (node.type === 'ImportExpression') target = node.source
    else if (node.type === 'TSExternalModuleReference') target = node.expression
    else if (node.type === 'TSImportType') target = node.argument
    const module = target?.type === 'StringLiteral' ? target.value :
      target?.type === 'TemplateLiteral' && target.expressions.length === 0 ? target.quasis[0]?.value.cooked : undefined
    if (module && matches(module)) {
      unsupported.push({ module, line: node.loc!.start.line, reason: 'Review the imported module shape and migrate this reference manually.' })
    }
  })

  for (const node of program.body) {
    if (node.type !== 'ImportDeclaration' && node.type !== 'ExportNamedDeclaration' && node.type !== 'ExportAllDeclaration') continue
    if (!node.source) continue
    const module = node.source.value
    if (!matches(module)) continue
    const issue = (reason: string) => unsupported.push({ module, line: node.loc!.start.line, reason })
    const quote = source[node.source.start!]
    if (module === 'cnfast') {
      edits.push({ start: node.source.start!, end: node.source.end!, text: quote + 'cn' + quote })
      continue
    }
    if (node.type === 'ExportAllDeclaration' || !node.specifiers.length ||
        node.attributes?.length || comments?.some(comment => comment.start! >= node.start! && comment.end! <= node.end!)) {
      issue('Review a wildcard, side effect, attribute or commented import manually.')
      continue
    }
    const imports = new Map<string, string[]>()
    const keyword = node.type === 'ImportDeclaration' ? 'import' : 'export'
    const typeOnly = node.type === 'ImportDeclaration' ? node.importKind === 'type' : node.exportKind === 'type'
    let safe = true
    for (const specifier of node.specifiers) {
      let target: string[] | undefined
      let local: string | undefined
      let type = false
      if (specifier.type === 'ImportNamespaceSpecifier' && migration === 'radix') {
        target = ['@fictjs/radix-ui', radixModules.get(module)!]
        local = specifier.local.name
      } else if (specifier.type === 'ImportDefaultSpecifier') {
        target = replacement(module, 'default')
        local = specifier.local.name
      } else if (specifier.type === 'ImportSpecifier' && specifier.imported.type === 'Identifier') {
        target = replacement(module, specifier.imported.name)
        local = specifier.local.name
        type = specifier.importKind === 'type'
      } else if (specifier.type === 'ExportSpecifier' && specifier.exported.type === 'Identifier') {
        target = replacement(module, specifier.local.name)
        local = specifier.exported.name
        type = specifier.exportKind === 'type'
      }
      if (!target || !local) {
        issue('No equivalent export for ' + source.slice(specifier.start!, specifier.end!) + '.')
        safe = false
        break
      }
      const [library, binding] = target
      const group = imports.get(library) ?? []
      group.push((type ? 'type ' : '') + binding + (binding === local ? '' : ' as ' + local))
      imports.set(library, group)
    }
    if (!safe) continue
    const suffix = source[node.end! - 1] === ';' ? ';' : ''
    const text = [...imports].map(([library, bindings]) =>
      `${keyword}${typeOnly ? ' type' : ''} { ${bindings.join(', ')} } from ${quote}${library}${quote}${suffix}`,
    ).join(source.includes('\r\n') ? '\r\n' : '\n')
    edits.push({ start: node.start!, end: node.end!, text })
  }
  let content = source
  for (const { start, end, text } of edits.reverse()) content = content.slice(0, start) + text + content.slice(end)
  unsupported.sort((a, b) => a.line - b.line)
  return { content, changes: edits.length, unsupported }
}

export { applyRtlMapping, transformDirection } from './rtl'
export { applyColorMapping, transformCssVars, type InlineColors } from './colors'
