import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

// Run after installing the public components. Keep the guide snippets as
// complete consumer modules, including the package and workspace imports.
export function materializeGuideSnippets(cwd) {
  const docs = path.resolve(import.meta.dirname, '../../apps/v4/content/docs/(root)')
  const read = name => readFileSync(path.join(docs, name), 'utf8')
  const write = (file, text) => writeFileSync(path.join(cwd, file), text)
  const update = (file, patch) => {
    const value = JSON.parse(readFileSync(path.join(cwd, file), 'utf8'))
    patch(value)
    write(file, JSON.stringify(value, null, 2))
  }
  const example = read('package-imports.mdx').match(/```json\n([\s\S]*?)\n```/)
  assert.ok(example, 'Missing package imports example')
  const { imports } = JSON.parse(example[1])
  assert.ok(imports['#components/*'])
  update('package.json', pkg => { pkg.imports = imports })
  update('tsconfig.json', ts => { ts.compilerOptions.paths['@workspace/ui/*'] = ['./src/*'] })
  const files = []
  for (const page of JSON.parse(read('meta.json')).pages) {
    const content = read(page + '.mdx')
    let index = 0
    for (const match of content.matchAll(/^```(tsx?)\n([\s\S]*?)\n```$/gm)) {
      const file = 'guide-' + page + '-' + index++ + '.' + match[1]
      write(file, match[2] + '\n')
      files.push(file)
    }
  }
  assert.ok(files.length, 'No TSX guides found')
  return files
}
