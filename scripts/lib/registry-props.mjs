import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

// Only count explicitly named JSX attributes on imported UI components.
// Spreads are opaque and renderer-specific refs, keys and arbitrary data/aria
// attributes do not describe the component's public prop vocabulary.
export function componentProps(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const imports = new Map()
  for (const node of source.statements) {
    if (!ts.isImportDeclaration(node) || node.importClause?.isTypeOnly) continue
    const module = node.moduleSpecifier.text.match(/\/ui(?:-rtl)?\/([\w-]+)$/)?.[1]
    const bindings = node.importClause?.namedBindings
    if (!module || !bindings || !ts.isNamedImports(bindings)) continue
    for (const item of bindings.elements) {
      if (!item.isTypeOnly) imports.set(item.name.text, module + '.' + (item.propertyName ?? item.name).text)
    }
  }
  const result = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const component = imports.get(node.tagName.getText(source))
      if (component) {
        for (const attribute of node.attributes.properties) {
          if (!ts.isJsxAttribute(attribute)) continue
          const prop = attribute.name.getText(source)
          if (/^(?:key|ref|aria-.*|data-.*)$/.test(prop)) continue
          result.add(component + '.' + prop)
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  if (imports.size) visit(source)
  return result
}

export function referenceProps(dirs) {
  const props = new Set()
  for (const dir of dirs) {
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir, { recursive: true })) {
      if (!file.endsWith('.tsx') || path.basename(file).startsWith('_')) continue
      const code = readFileSync(path.join(dir, file), 'utf8')
      for (const prop of componentProps(file, code)) props.add(prop)
    }
  }
  return [...props].sort()
}

// Generate type assertions inside the real CLI consumer. Check the union of
// known prop keys (e.g. single and multiple Select), without allowing an any
// or string index signature to satisfy an entire component's contract.
export function registryPropChecks(props) {
  let count = 0
  const lines = [
    'type Keys<T> = T extends unknown ? string extends keyof T ? never : keyof T : never',
    'type Missing<P extends string, T, K extends string> = `${P}.${Exclude<K, Keys<T>>}`',
    'type Check<T extends never> = T',
  ]
  const groups = new Map()
  for (const key of props) {
    // Upstream field-checkbox places this input-only attribute on a label.
    if (key === 'field.FieldLabel.defaultChecked') continue
    const component = key.slice(0, key.lastIndexOf('.'))
    if (!groups.has(component)) groups.set(component, [])
    groups.get(component).push(JSON.stringify(key.slice(component.length + 1)))
    count++
  }
  for (const [component, names] of groups) {
    const [file, name] = component.split('.')
    const propsType = `Parameters<typeof import('@/components/ui/${file}').${name}>[0]`
    lines.push(`export type Props${lines.length} = Check<Missing<'${component}', ${propsType}, ${names.join(' | ')}>>`)
  }
  return { count, source: lines.join('\n') + '\n' }
}
