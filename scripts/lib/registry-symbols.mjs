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
