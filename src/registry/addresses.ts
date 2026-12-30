import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseGitHubItem } from '../../packages/registry/src/github'
import { isRegistryItemName } from '../../packages/registry/src/namespace'
import { resolvePathWithinRoot } from '../core/io'

// Display the origin only. Paths and query parameters can carry private tokens.
export function publicRegistry(value: string) {
  if (value === 'builtin') return value
  if (parseGitHubItem(value)) return 'https://github.com'
  if (value.startsWith('./')) return 'file:'
  try {
    const url = new URL(value)
    return url.protocol === 'file:' ? 'file:' : url.origin
  } catch {
    return '(invalid registry)'
  }
}

export function isItemAddress(input: string) {
  return /^(?:https?|file):\/\//.test(input) || (!input.startsWith('@') && !input.includes('://') && /\.json$/i.test(input))
}

export function validateItemAddress(input: unknown): input is string {
  if (typeof input !== 'string') return false
  if (parseGitHubItem(input)) return true
  if (!isItemAddress(input)) return false
  if (input.startsWith('./')) return !input.includes('\\') && !input.split('/').includes('..')
  try {
    const url = new URL(input)
    return ['https:', 'http:', 'file:'].includes(url.protocol) &&
      !url.username && !url.password && !url.search && !url.hash
  } catch {
    return false
  }
}

export function assertRegistryItems(input: unknown): asserts input is Record<string, string> {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      !Object.entries(input).every(([key, value]) => isRegistryItemName(key) && validateItemAddress(value))) {
    throw new Error('Expected registryItems to map item names to local JSON files, GitHub items or public manifest URLs.')
  }
}

// Persist only the exact public address supplied by the project owner. A
// project-relative path stays portable when the project is checked out elsewhere.
export function itemAddress(input: string, root: string) {
  if (!/^(?:https?|file):\/\//.test(input)) {
    const file = path.resolve(root, input)
    const relative = path.relative(root, file).split(path.sep).join('/')
    input = relative.startsWith('../') || path.isAbsolute(relative) ? pathToFileURL(file).href : './' + relative
  }
  if (!validateItemAddress(input)) {
    throw new Error('Use a public item URL without credentials or query parameters. Configure private sources in registries.')
  }
  const url = input.startsWith('./') ? pathToFileURL(resolvePathWithinRoot(root, input)).href : new URL(input).href
  return { url, address: input.startsWith('./') ? input : url }
}
