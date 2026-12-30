import { copyFile, mkdir, readdir, readFile, rm } from 'node:fs/promises'
import path from 'node:path'

// The offline CLI catalog is consumed by Storybook and the package build.
// Refresh it after regenerating the public files even if tsup ran first.
export async function copyExamples(projectRoot) {
  const source = path.join(projectRoot, 'apps/v4/public/r/fict')
  const output = path.join(projectRoot, 'dist/examples')
  const index = JSON.parse(await readFile(path.join(source, 'index.json'), 'utf8'))
  const examples = index.filter(entry => entry.type === 'registry:example')
  for (const { name } of examples) {
    if (typeof name !== 'string' || !/^[a-z0-9-]+$/.test(name)) throw new Error(`Invalid example name: ${name}`)
  }
  await rm(output, { recursive: true, force: true })
  await mkdir(output, { recursive: true })
  for (const { name } of examples) {
    await copyFile(path.join(source, name + '.json'), path.join(output, name + '.json'))
  }
  await copyFile(path.join(source, 'index.json'), path.join(output, 'index.json'))
}

// The Node metadata API reads only the requested file. Keep large icon and
// registry indexes out of the JavaScript bundles used for CLI startup.
export async function copyRegistryMetadata(projectRoot) {
  const source = path.join(projectRoot, 'apps/v4/public/r')
  const output = path.join(projectRoot, 'dist/catalog')
  const colors = (await readdir(path.join(source, 'colors')))
    .filter(file => file !== 'index.json' && /^[a-z]+\.json$/.test(file))
    .map(file => 'colors/' + file)
  for (const file of ['config.json', 'fict/registry.json', 'icons/index.json', ...colors]) {
    const dest = path.join(output, file)
    await mkdir(path.dirname(dest), { recursive: true })
    await copyFile(path.join(source, file), dest)
  }
}
