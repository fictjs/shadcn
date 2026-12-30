import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import {
  isBuiltinNamespace, isRegistryNamespace, parseRegistryName, resolveRegistryRequest,
} from '../../packages/registry/src/namespace'
import { RegistryNotConfiguredError } from '../../packages/registry/src/errors'
import type { FictcnConfig } from '../core/types'
import { builtinLibrary } from './builtin'
import { getBuiltinExample } from './examples'
import type { RegistryEntry } from './types'

function builtin(name: string) {
  return builtinLibrary[name] ?? getBuiltinExample(name)
}

export async function fetchNamespace(
  config: FictcnConfig, namespace: string, name: string, timeout: number, search?: URLSearchParams,
) {
  if (!isRegistryNamespace(namespace) || !config.registries?.[namespace]) {
    throw new RegistryNotConfiguredError(namespace)
  }
  const request = resolveRegistryRequest(config.registries[namespace], name, config.style, process.env, namespace)
  const url = new URL(request.url)
  if (url.protocol !== 'file:') {
    for (const [key, value] of search ?? []) url.searchParams.set(key, value)
  }
  const label = namespace + '/' + name
  const failed = (detail: string, statusCode?: number) => Object.assign(
    new Error('Failed to load ' + label + ' (' + detail + ').'),
    { registry: label, statusCode, code: detail === 'invalid JSON' ? 'PARSE_ERROR' : 'FETCH_ERROR' },
  )
  let text: string
  if (url.protocol === 'file:') {
    text = await readFile(fileURLToPath(url), 'utf8').catch(() => { throw failed('cannot read manifest') })
  } else {
    // Never forward a configured private header to a redirect or cache one
    // caller's credentials and response for another caller.
    request.headers.accept ??= 'application/json'
    const response = await fetch(url, {
      headers: request.headers, redirect: 'error', signal: AbortSignal.timeout(timeout),
    }).catch(() => { throw failed('network error') })
    if (!response.ok) throw failed('HTTP ' + response.status, response.status)
    text = await response.text().catch(() => { throw failed('incomplete response') })
  }
  url.search = ''
  try {
    return { payload: JSON.parse(text) as unknown, url: url.href }
  } catch {
    throw failed('invalid JSON')
  }
}

// Follow only explicit project namespaces. Bare dependencies use builtins,
// or siblings for application-specific names. Repeated visits are deduplicated
// here and cycles are reported by the installation graph resolver.
export async function loadNamespacedEntries(
  config: FictcnConfig, names: Iterable<string>, timeout: number,
  normalize: (payload: unknown, url: string, reference: string) => Promise<RegistryEntry | null>,
) {
  const entries = new Map<string, RegistryEntry>()
  const queue = new Set(names)
  for (const reference of queue) {
    const parsed = parseRegistryName(reference)
    if (!parsed || isBuiltinNamespace(parsed.namespace)) {
      const item = builtin(parsed?.name ?? reference)
      if (!item) throw new Error('Unknown built-in registry entry: ' + reference)
      entries.set(reference, { ...item, source: 'builtin', name: reference })
      for (const child of item.registryDependencies) queue.add(child)
      continue
    }

    const { namespace, name } = parsed
    const { payload, url } = await fetchNamespace(config, namespace, name, timeout)
    const item = await normalize(payload, url, reference)
    if (!item || item.name !== name) throw new Error('Expected a matching registry manifest for ' + reference)
    const registryDependencies = item.registryDependencies.map(child => {
      const target = child.startsWith('@') || builtin(child) ? child : namespace + '/' + child
      queue.add(target)
      return target
    })
    entries.set(reference, { ...item, source: namespace, name: reference, registryDependencies })
  }
  return [...entries.values()]
}
