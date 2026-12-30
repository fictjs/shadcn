import { editSource, parseSource, walk, type Edit } from '../../packages/registry/src/syntax'

// Rewrite module strings, never text inside JSX, comments, code samples or
// CSS files. Retain the original quote style and surrounding import syntax.
export function rewriteModuleSpecifiers(source: string, file: string, replace: (id: string) => string | undefined) {
  if (!/\.[cm]?[jt]sx?$/i.test(file) || !/\b(?:from|import|require)\b/.test(source)) return source
  const edits: Edit[] = []
  walk(parseSource(source, file).program, node => {
    const literal = node.type === 'ImportDeclaration' || node.type === 'ExportAllDeclaration' ||
      node.type === 'ExportNamedDeclaration' || node.type === 'ImportExpression' ? node.source
      : node.type === 'TSImportType' ? node.argument
        : node.type === 'TSExternalModuleReference' ? node.expression
          : node.type === 'CallExpression' && (node.callee.type === 'Import' ||
            node.callee.type === 'Identifier' && node.callee.name === 'require') ? node.arguments[0] : null
    if (literal?.type !== 'StringLiteral' || literal.start == null || literal.end == null) return
    const next = replace(literal.value)
    if (next === undefined || next === literal.value) return
    const quote = source[literal.start]!
    const text = JSON.stringify(next).slice(1, -1)
    edits.push({ start: literal.start + 1, end: literal.end - 1, text: quote === "'" ? text.replaceAll("'", "\\'") : text })
  })
  return editSource(source, edits)
}
