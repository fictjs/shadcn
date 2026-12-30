import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

// Follow the Commander registrations from the entrypoint without executing
// upstream actions or including unregistered and deprecated source files.
export function cliReference(root) {
  const result = new Map()
  const modules = new Map()

  function declarations(file) {
    if (modules.has(file)) return modules.get(file)
    const code = readFileSync(file, 'utf8')
    const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest)
    const commands = new Map()
    modules.set(file, commands)
    function record(name, expression) {
      const chain = []
      while (ts.isCallExpression(expression) && ts.isPropertyAccessExpression(expression.expression)) {
        chain.unshift([expression.expression.name.text, expression.arguments[0]])
        expression = expression.expression.expression
      }
      if (ts.isNewExpression(expression) && expression.expression.text === 'Command') {
        commands.set(name, { aliases: [], flags: [], children: [] })
      } else if (!ts.isIdentifier(expression)) return
      let command = commands.get(name ?? expression.text)
      if (!command) return
      for (const [method, value] of chain) {
        if (method === 'addCommand') {
          command.children.push(() => commands.get(value.text))
        } else if (['name', 'alias', 'option', 'command'].includes(method)) {
          if (!value || !ts.isStringLiteralLike(value)) throw new Error('Expected literal ' + method + ' in ' + file)
          if (method === 'name') command.name = value.text
          if (method === 'alias') command.aliases.push(value.text)
          if (method === 'option') command.flags.push(...value.text.match(/--?[\w-]+/g))
          if (method === 'command') {
            const child = { name: value.text.split(' ')[0], aliases: [], flags: [], children: [] }
            command.children.push(() => child)
            command = child
          }
        }
      }
    }
    function scan(nodes) {
      for (const node of nodes) {
        if (ts.isImportDeclaration(node) && node.moduleSpecifier.text.startsWith('@/src/commands/')) {
          const target = path.join(root, node.moduleSpecifier.text.slice('@/src/'.length))
          const imports = declarations(existsSync(target + '.ts') ? target + '.ts' : path.join(target, 'index.ts'))
          for (const binding of node.importClause.namedBindings.elements) {
            commands.set(binding.name.text, imports.get((binding.propertyName ?? binding.name).text))
          }
        }
        if (ts.isFunctionDeclaration(node) && node.name?.text === 'main') scan(node.body.statements)
        if (ts.isVariableStatement(node)) {
          for (const item of node.declarationList.declarations) {
            if (item.initializer) record(item.name.text, item.initializer)
          }
        }
        if (ts.isExpressionStatement(node)) record(undefined, node.expression)
      }
    }
    scan(source.statements)
    return commands
  }

  function visit(command, prefix) {
    if (!command?.name) throw new Error('Unresolved CLI registration under ' + prefix)
    for (const name of [command.name, ...command.aliases]) {
      const key = prefix + name
      if (result.has(key)) throw new Error('Duplicate CLI command ' + key)
      result.set(key, command.flags.toSorted())
    }
    for (const child of command.children) visit(child(), prefix + command.name + ' ')
  }

  const program = declarations(path.join(root, 'index.ts')).get('program')
  if (!program?.children.length) throw new Error('Missing CLI command registrations.')
  for (const child of program.children) visit(child(), '')
  return Object.fromEntries([...result].sort(([a], [b]) => a.localeCompare(b, 'en')))
}
