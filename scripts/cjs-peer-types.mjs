import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { argv } from 'node:process'

// tsup strips import attributes from declaration bundles. The CJS output runs
// on Node 22+, but TypeScript's node16 resolver needs explicit type-only
// imports to read declarations from ESM-only dependencies (TS1479).
const esm = argv.slice(2)
for (const name of readdirSync('dist').filter(name => name.endsWith('.d.cts'))) {
  const path = 'dist/' + name
  const content = readFileSync(path, 'utf8')
  const adapted = content.replace(/^import (\{[^;]+\}) from ['"]([^'"]+)['"];?$/gm, (statement, names, id) => {
    if (!esm.some(pkg => id === pkg || id.startsWith(pkg + '/'))) return statement
    return `import type ${names} from '${id}' with { 'resolution-mode': 'import' };`
  })
  if (adapted !== content) writeFileSync(path, adapted)
}
