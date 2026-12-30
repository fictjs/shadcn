import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

function read(filename) {
  try {
    return fs.readFileSync(filename, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

// The site, CLI tests and Storybook all read these files during development.
// Stage every change first. Replace individual files with same-directory
// renames, publish the indexes last and only then retire old manifests.
export function publishFiles(files, catalogRoot) {
  const stale = []
  if (catalogRoot) {
    const index = path.join(catalogRoot, 'index.json')
    const names = new Set(JSON.parse(files.get(index)).map(entry => entry.name))
    const previous = read(index)
    if (previous) {
      // A damaged index can be rebuilt, but cannot identify obsolete files.
      let entries
      try { entries = JSON.parse(previous) } catch { entries = [] }
      for (const entry of Array.isArray(entries) ? entries : []) {
        const name = entry?.name
        if (typeof name !== 'string' || !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(name) || names.has(name)) continue
        const file = path.join(catalogRoot, name + '.json')
        if (!files.has(file)) stale.push(file)
      }
    }
  }

  const pending = new Map()
  try {
    for (const [filename, content] of files) {
      if (read(filename) === content) continue
      const folder = path.dirname(filename)
      fs.mkdirSync(folder, { recursive: true })
      const temp = path.join(folder, '.fictcn-' + randomUUID() + '.tmp')
      pending.set(filename, temp)
      fs.writeFileSync(temp, content, { flag: 'wx' })
    }
    for (const [filename, temp] of pending) {
      fs.renameSync(temp, filename)
      pending.delete(filename)
    }
    for (const filename of stale) fs.rmSync(filename, { force: true })
  } finally {
    for (const temp of pending.values()) fs.rmSync(temp, { force: true })
  }
}
