import { projectLanguageConfig } from '../core/language'
import { readJsoncFile, resolvePathWithinRoot } from '../core/io'

// Reverse only local, unambiguous package imports. Conditional, external,
// blocked and more specific entries can shadow a wildcard. Never choose a
// shorthand that would resolve to a different file in Node or a bundler.
const valid = (value: string) => value.split('/').every(part =>
  part && part !== '.' && part !== '..' && part !== 'node_modules' && /^[\w@.~*-]+$/.test(part))

function matches(pattern: string, value: string) {
  const [start, end] = pattern.split('*')
  if (end === undefined) return pattern === value ? '' : undefined
  if (!value.startsWith(start!) || !value.endsWith(end) || value.length <= start!.length + end.length) return
  return value.slice(start!.length, value.length - end.length)
}

export async function packageImports(root: string, tsx = true) {
  const file = resolvePathWithinRoot(root, 'package.json')
  const pkg = await readJsoncFile<{ imports?: Record<string, unknown> }>(file).catch(() => null)
  if (!pkg?.imports || typeof pkg.imports !== 'object' || Array.isArray(pkg.imports)) return
  const patterns = Object.entries(pkg.imports)
    .filter(([key]) => key.startsWith('#') && valid(key.slice(1)) && key.split('*').length <= 2)
    .map(([key, value]) => ({ key, value, prefix: key.includes('*') ? key.indexOf('*') : Infinity }))
    .sort((a, b) => b.prefix - a.prefix || b.key.length - a.key.length)
  const local = patterns.flatMap(({ key, value }) =>
    typeof value === 'string' && value.startsWith('./') && valid(value.slice(2)) &&
      value.split('*').length === key.split('*').length ? [{ key, path: value.slice(2) }] : [])
    .sort((a, b) => Number(a.key.includes('*')) - Number(b.key.includes('*')) || b.path.length - a.path.length)
  if (!local.length) return
  const ts = await readJsoncFile<{
    compilerOptions?: { allowImportingTsExtensions?: boolean; resolvePackageJsonImports?: boolean; moduleResolution?: string }
  }>(resolvePathWithinRoot(root, await projectLanguageConfig(root, tsx))).catch(() => null)
  const options = ts?.compilerOptions
  if (options?.resolvePackageJsonImports === false ||
    options?.moduleResolution && !/^(bundler|nodenext|node16)$/i.test(options.moduleResolution)) return
  return (destination: string) => {
    if (!valid(destination) || destination.includes('*')) return
    for (const entry of local) {
      const segment = matches(entry.path, destination)
      if (segment === undefined) continue
      const id = entry.key.replace('*', segment)
      // A broad mapping like "#src/*": "./src/*" exposes the extension.
      // TypeScript rejects these imports with TS5097 unless explicitly enabled.
      if (!valid(id.slice(1)) || /\.[cm]?tsx?$/i.test(id) && !options?.allowImportingTsExtensions) continue
      if (patterns.find(item => matches(item.key, id) !== undefined)?.key === entry.key) return id
    }
  }
}
