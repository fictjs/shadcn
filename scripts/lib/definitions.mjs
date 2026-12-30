// Evaluate only static literal data, without executing the reference checkout.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

export function definitions(root, file) {
  const source = ts.createSourceFile(file, readFileSync(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest)
  const variables = new Map()
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    for (const item of statement.declarationList.declarations) variables.set(item.name.text, item.initializer)
  }
  function read(node) {
    if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return read(node.expression)
    if (ts.isStringLiteral(node)) return node.text
    if (ts.isNumericLiteral(node)) return Number(node.text)
    if (node.kind === ts.SyntaxKind.FalseKeyword || node.kind === ts.SyntaxKind.TrueKeyword) {
      return node.kind === ts.SyntaxKind.TrueKeyword
    }
    if (ts.isIdentifier(node) && variables.has(node.text)) return read(variables.get(node.text))
    if (ts.isArrayLiteralExpression(node)) {
      return node.elements.flatMap(item => ts.isSpreadElement(item) ? read(item.expression) : [read(item)])
    }
    if (ts.isObjectLiteralExpression(node)) {
      return Object.fromEntries(node.properties.map(prop => {
        if (!ts.isPropertyAssignment(prop)) throw new Error('Expected a named preset attribute.')
        return [prop.name.text, read(prop.initializer)]
      }))
    }
    throw new Error('Unsupported preset expression in ' + file)
  }
  return key => read(variables.get(key))
}
