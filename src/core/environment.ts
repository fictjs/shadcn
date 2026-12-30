import { constants, lstatSync } from 'node:fs'
import { open, readFile } from 'node:fs/promises'
import path from 'node:path'
import { parseEnv } from 'node:util'

import { registryEnvVars } from '../../packages/registry/src/environment'
import { ensureDir, resolvePathWithinRoot } from './io'

const variants = ['.env.local', '.env', '.env.development.local', '.env.development']

export function isEnvironmentFile(file: string) {
  return /^\.env(?:\.|$)/i.test(path.basename(file))
}

export interface EnvironmentSource {
  owner: string
  relativePath?: string
  defaults: Record<string, string>
}

export function environmentFile(owner: string, relativePath: string, content: string): EnvironmentSource {
  const defaults = parseEnv(content.replace(/^[ \t]*export[ \t]+/gm, ''))
  if (!Object.keys(defaults).length && content.split('\n').some(line => !/^\s*(?:#|$)/.test(line))) {
    throw new Error('Invalid registry environment file: ' + relativePath)
  }
  return { owner, relativePath, defaults: registryEnvVars(defaults) }
}

function literal(value: string) {
  if (/^[\w:/.-]*$/.test(value)) return value
  return value.includes("'") ? '"' + value + '"' : "'" + value + "'"
}

async function readEnvironment(root: string, name: string) {
  const file = resolvePathWithinRoot(root, name)
  const stat = lstatSync(file, { throwIfNoEntry: false })
  if (!stat) return { file, exists: false, keys: new Set<string>(), separator: '', eol: '\n' }
  if (!stat.isFile() || stat.nlink !== 1) throw new Error('Expected a regular environment file: ' + name)
  const current = await readFile(file, 'utf8')
  const eol = current.includes('\r\n') ? '\r\n' : '\n'
  // Retain comments, quotes, blank values and even existing multiline text.
  // Do not include any project values in a plan or a patch.
  const keys = new Set(Object.keys(parseEnv(current.replace(/^[ \t]*export[ \t]+/gm, ''))))
  return { file, exists: true, keys, separator: current && !current.endsWith('\n') ? eol : '', eol }
}

// These files belong to the application, never to a lock entry. Only plan
// missing keys after all registry dependencies and file conflicts are known.
export async function planEnvironment(root: string, sources: EnvironmentSource[]) {
  const snapshots = new Map<string, Awaited<ReturnType<typeof readEnvironment>>>()
  const existing = new Set<string>()
  let preferred: string | undefined
  if (sources.some(source => !source.relativePath)) {
    for (const name of variants) {
      const snapshot = await readEnvironment(root, name)
      snapshots.set(name, snapshot)
      if (snapshot.exists) preferred ??= name
      for (const key of snapshot.keys) existing.add(key)
    }
  }
  const targets = new Map<string, Map<string, { owner: string; value: string }>>()
  for (const { owner, relativePath, defaults } of sources) {
    const name = relativePath ?? preferred ?? variants[0]
    if (!snapshots.has(name)) snapshots.set(name, await readEnvironment(root, name))
    const snapshot = snapshots.get(name)!
    const target = targets.get(name) ?? new Map()
    for (const [key, value] of Object.entries(defaults)) {
      if (!snapshot.keys.has(key) && (relativePath || !existing.has(key))) target.set(key, { owner, value })
    }
    if (target.size) targets.set(name, target)
  }
  return Array.from(targets, ([relativePath, variables]) => {
    const snapshot = snapshots.get(relativePath)!
    const names = [...variables.keys()]
    return {
      relativePath, names, changed: new Set([...variables.values()].map(variable => variable.owner)),
      current: snapshot.exists ? '' : null,
      content: names.map(name => name + '=<redacted>\n').join(''),
      async write() {
        const { file, exists, keys, separator, eol } = await readEnvironment(root, relativePath)
        const additions = [...variables].filter(([key]) => !keys.has(key))
        if (!additions.length) return
        const flags = constants.O_WRONLY | constants.O_APPEND | (constants.O_NOFOLLOW ?? 0)
        await ensureDir(path.dirname(file))
        const handle = await open(file, exists ? flags : flags | constants.O_CREAT | constants.O_EXCL, 0o600)
        try {
          await handle.writeFile(separator + additions.map(([key, entry]) => key + '=' + literal(entry.value) + eol).join(''))
        } finally {
          await handle.close()
        }
      },
    }
  })
}

export async function applyEnvironment(
  plans: Awaited<ReturnType<typeof planEnvironment>>,
  dryRun: boolean,
  log: (message: string) => void,
) {
  for (const plan of plans) {
    if (!dryRun) await plan.write()
    log((dryRun ? 'Would add' : 'Added') + ' variables to ' + plan.relativePath + ': ' + plan.names.join(', '))
  }
}
