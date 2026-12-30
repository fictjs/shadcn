import ts from 'typescript'

export function registrySymbols(file, code, runtimeOnly = false) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const names = new Set()
  for (const node of source.statements) {
    if (ts.isExportDeclaration(node)) {
      if (!node.exportClause || !ts.isNamedExports(node.exportClause)) {
        throw new Error(`Resolve wildcard export in ${file} before refreshing the contract.`)
      }
      for (const item of node.exportClause.elements) {
        if (!runtimeOnly || !(node.isTypeOnly || item.isTypeOnly)) names.add(item.name.text)
      }
    } else if (node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (runtimeOnly && (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node))) continue
      if (node.name) names.add(node.name.text)
      if (ts.isVariableStatement(node)) {
        for (const declaration of node.declarationList.declarations) names.add(declaration.name.text)
      }
    }
  }
  return names
}

export function previewCards(file, code, include = specifier => specifier.includes('/cards/')) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const cards = new Set()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
    if (!include(statement.moduleSpecifier.text)) continue
    const imports = statement.importClause?.namedBindings
    if (imports && ts.isNamedImports(imports)) {
      for (const name of imports.elements) cards.add(name.name.text)
    }
  }
  return [...renderedTags(source)].filter(tag => cards.has(tag)).sort()
}

function renderedTags(source) {
  const used = new Set()
  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      used.add(node.tagName.getText(source))
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return used
}

export function jsxTags(file, code) {
  return renderedTags(ts.createSourceFile(file, code, ts.ScriptTarget.Latest))
}

// Galleries in different bases can share a filename and still demonstrate
// different interactions. Track each named case independently.
export function galleryTitles(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const titles = new Set()
  function visit(node) {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        node.tagName.getText(source) === 'Example') {
      const title = node.attributes.properties.find(prop =>
        ts.isJsxAttribute(prop) && prop.name.getText(source) === 'title')?.initializer
      if (!title || !ts.isStringLiteral(title)) throw new Error(`Expected a literal Example title in ${file}`)
      titles.add(title.text)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return [...titles].sort()
}

// Record actual slot attributes, including props passed through renderElement
// and the alternatives of statically named conditional slots. A CSS selector
// referencing another component's slot is not evidence that a part exists.
export function registrySlots(file, code) {
  return literalAttributes(file, code, 'data-slot')
}

export function literalAttributes(file, code, attribute) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const slots = new Set()
  function collect(node) {
    if (!node) return
    if (ts.isStringLiteralLike(node)) slots.add(node.text)
    else if (ts.isJsxExpression(node) || ts.isParenthesizedExpression(node)) collect(node.expression)
    else if (ts.isConditionalExpression(node)) {
      collect(node.whenTrue)
      collect(node.whenFalse)
    }
  }
  function visit(node) {
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && node.name.text === attribute) {
      collect(node.initializer)
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return [...slots].sort()
}

export function compoundMembers(file, code, name) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  for (const node of source.statements) {
    if (!ts.isVariableStatement(node)) continue
    for (const { name: id, initializer } of node.declarationList.declarations) {
      if (id.text !== name || !initializer || !ts.isObjectLiteralExpression(initializer)) continue
      return initializer.properties.map(property => {
        if (property.name?.text) return property.name.text
        throw new Error(`Resolve computed member in ${name} (${file}).`)
      }).sort()
    }
  }
  throw new Error(`Missing compound export ${name} in ${file}.`)
}

// Read the shape recorded in each upstream server.registerTool call. Stop on
// computed schemas so a future refactor cannot silently erase the contract.
export function registryTools(file, code) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
  const tools = new Map()
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'registerTool') {
      const [name, options] = node.arguments
      const schema = options?.properties?.find(field => field.name?.text === 'inputSchema')?.initializer
      const shape = schema?.arguments?.[0]
      if (!name || !ts.isStringLiteral(name) || !shape || !ts.isObjectLiteralExpression(shape) ||
          shape.properties.some(field => !field.name?.text) || tools.has(name.text)) {
        throw new Error('Resolve the MCP tool and input keys in ' + file + ' before updating the reference.')
      }
      tools.set(name.text, shape.properties.map(field => field.name.text).sort())
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  if (!tools.size) throw new Error('Missing MCP tools in ' + file)
  return Object.fromEntries(tools)
}
