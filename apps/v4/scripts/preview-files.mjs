import fs from 'node:fs'
import path from 'node:path'

// Both the isolated website and Storybook compile the exact sources a CLI
// consumer would install. Reject inconsistent manifests before writing files.
export function collectPreviewFiles(entries, catalog) {
  const files = new Map()
  const targets = new Map()
  for (const item of entries.values()) {
    for (const file of item.files) {
      if (!/^src\/(?:[\w-]+\/)*[\w-]+(?:\.d)?\.(?:js|ts|tsx|css)$/.test(file.path)) {
        throw new Error('Invalid preview file path: ' + file.path)
      }
      if (files.has(file.path) && files.get(file.path) !== file.content) {
        throw new Error('Conflicting preview sources for ' + file.path)
      }
      files.set(file.path, file.content)
    }
    if (item.type === 'registry:style' || item.type === 'registry:font') continue
    if (item.type === 'registry:block') {
      const file = item.files.find(file => file.path === 'src/components/blocks/' + item.name + '.tsx')
      const component = file?.content.match(/^export function (\w+)\(/m)?.[1]
      if (!component) throw new Error('Missing block root: ' + item.name)
      targets.set(item.name, { path: file.path, component })
      continue
    }

    const example = item.type === 'registry:example' ? item
      : catalog[item.name]?.map(name => entries.get(name))
        .find(entry => entry?.type === 'registry:example' && entry.registryDependencies.includes(item.name))
    if (!example) throw new Error('Missing direct example for ' + item.name)
    targets.set(item.name, { path: example.files[0].path, component: 'default' })
  }
  return { targets, files }
}

export function materializePreviews(root, entries, catalog) {
  const { targets, files } = collectPreviewFiles(entries, catalog)
  for (const [name, source] of files) {
    const file = path.join(root, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, source)
  }
  return targets
}
