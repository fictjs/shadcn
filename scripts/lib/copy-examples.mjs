import { readdir, readFile } from 'node:fs/promises'
import { publishFiles } from './catalog-output.mjs'
import path from 'node:path'

// The offline CLI catalog is consumed by Storybook and the package build.
// Refresh it after regenerating the public files even if tsup ran first.
export async function copyExamples(projectRoot) {
  const source = path.join(projectRoot, 'apps/v4/public/r/fict')
  const output = path.join(projectRoot, 'dist/examples')
  const catalog = await readFile(path.join(source, 'index.json'), 'utf8')
  const index = JSON.parse(catalog)
  const examples = index.filter(entry => entry.type === 'registry:example')
  for (const { name } of examples) {
    if (typeof name !== 'string' || !/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid example name: ${name}`)
  }
  const files = new Map()
  for (const { name } of examples) {
    files.set(path.join(output, name + '.json'), await readFile(path.join(source, name + '.json'), 'utf8'))
  }
  files.set(path.join(output, 'index.json'), catalog)
  publishFiles(files, output)
}

// The Node metadata API reads only the requested file. Keep large icon and
// registry indexes out of the JavaScript bundles used for CLI startup.
export async function copyRegistryMetadata(projectRoot) {
  const source = path.join(projectRoot, 'apps/v4/public/r')
  const output = path.join(projectRoot, 'dist/catalog')
  const colors = (await readdir(path.join(source, 'colors')))
    .filter(file => file !== 'index.json' && /^[a-z]+\.json$/.test(file))
    .map(file => 'colors/' + file)
  const files = new Map()
  for (const file of ['config.json', 'icons/index.json', ...colors, 'fict/registry.json']) {
    const dest = path.join(output, file)
    files.set(dest, await readFile(path.join(source, file), 'utf8'))
  }
  publishFiles(files)
}
