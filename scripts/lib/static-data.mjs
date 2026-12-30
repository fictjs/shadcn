import { createHash } from 'node:crypto'
import ts from 'typescript'

// Read literal data without evaluating application code from either checkout.
export function literal(node) {
  if (ts.isStringLiteral(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -literal(node.operand)
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal)
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.map(prop => {
      if (!ts.isPropertyAssignment(prop)) throw new Error('Expected a literal property.')
      const value = prop.initializer
      return [prop.name.text, prop.name.text === 'icon' && ts.isIdentifier(value) ? value.text : literal(value)]
    }))
  }
  if (ts.isSatisfiesExpression(node) || ts.isAsExpression(node)) return literal(node.expression)
  throw new Error('Unsupported static data expression ' + node.getText().slice(0, 60))
}

export function staticRows(file, code, name) {
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)
  for (const statement of tree.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const declaration of statement.declarationList.declarations) {
      if (declaration.name.text !== name || !declaration.initializer) continue
      const rows = literal(declaration.initializer)
      if (Array.isArray(rows) && rows.length) return rows
    }
  }
  throw new Error(`Missing static rows for ${name} in ${file}`)
}

// Preserve row order and values but ignore the order of fields on each row.
export function rowSnapshot(rows) {
  const data = rows.map(row => Object.keys(row).sort().map(key => [key, row[key]]))
  return { count: rows.length, sha256: createHash('sha256').update(JSON.stringify(data)).digest('hex') }
}
