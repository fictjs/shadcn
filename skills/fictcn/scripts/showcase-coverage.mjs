import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, relative, resolve } from 'node:path'
import { argv, cwd, stdout } from 'node:process'

const [ui, ...roots] = argv.slice(2)
if (!ui || !roots.length) throw new Error('Expected a UI directory and one or more showcase files or directories.')
const ts = createRequire(resolve(cwd(), 'package.json'))('typescript')
// Prefer the nearest project. A workspace tsconfig must not override a
// JavaScript app's own path mappings. TypeScript wins ties in one folder.
const config = ['tsconfig.json', 'jsconfig.json']
  .map(name => ts.findConfigFile(cwd(), ts.sys.fileExists, name))
  .filter(Boolean)
  .sort((left, right) => dirname(right).length - dirname(left).length)[0]
const options = config
  ? ts.getParsedCommandLineOfConfigFile(config, {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic(error) { throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n')) },
  }).options
  : { moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.Preserve }

function files(name) {
  const absolute = resolve(name)
  if (statSync(absolute).isFile()) return /\.[jt]sx?$/.test(name) && !name.endsWith('.d.ts') ? [absolute] : []
  return readdirSync(absolute, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith('.') || ['dist', 'node_modules'].includes(entry.name) || entry.isSymbolicLink()) return []
    return files(resolve(absolute, entry.name))
  })
}

const modules = new Map(files(ui).map(file => [realpathSync(file), relative(resolve(ui), file)]))
const missing = new Map(modules)
const pages = new Set(roots.flatMap(files))
for (const page of pages) {
  const source = ts.createSourceFile(page, readFileSync(page, 'utf8'), ts.ScriptTarget.Latest)
  function visit(node) {
    let specifier
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause
      if (!clause || clause.isTypeOnly) return
      const list = clause.namedBindings
      if (!clause.name && list && ts.isNamedImports(list) && list.elements.every(item => item.isTypeOnly)) return
      specifier = node.moduleSpecifier
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) specifier = node.arguments[0]
    if (specifier && ts.isStringLiteralLike(specifier)) {
      const { resolvedModule } = ts.resolveModuleName(specifier.text, page, options, ts.sys)
      if (resolvedModule) missing.delete(realpathSync(resolvedModule.resolvedFileName))
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}

stdout.write(JSON.stringify({
  files: pages.size, components: modules.size, imported: modules.size - missing.size, missing: [...missing.values()].sort(),
}, null, 2) + '\n')
