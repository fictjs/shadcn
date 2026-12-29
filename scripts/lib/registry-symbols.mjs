import ts from 'typescript'

export function registrySymbols(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const names = new Set()
  for (const node of source.statements) {
    if (ts.isExportDeclaration(node)) {
      if (!node.exportClause || !ts.isNamedExports(node.exportClause)) {
        throw new Error(`Resolve wildcard export in ${file} before refreshing the contract.`)
      }
      for (const item of node.exportClause.elements) names.add(item.name.text)
    } else if (node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (node.name) names.add(node.name.text)
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) names.add(declaration.name.text)
      }
    }
  }
  return names
}

export function previewCards(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const cards = new Set()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
    if (!statement.moduleSpecifier.text.includes('/cards/')) continue
    const imports = statement.importClause?.namedBindings
    if (imports && ts.isNamedImports(imports)) {
      for (const name of imports.elements) cards.add(name.name.text)
    }
  }
  const used = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source)
      if (cards.has(tag)) used.add(tag)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return [...used].sort()
}
