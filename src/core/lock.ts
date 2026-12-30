import { isDeepStrictEqual } from 'node:util'

import type { LockEntry } from './types'

export function recordInstallation(
  entries: Record<string, LockEntry>,
  { name, version }: Pick<LockEntry, 'name' | 'version'>,
  source: string,
  files: LockEntry['files'],
  targets?: LockEntry['targets'],
): boolean {
  const previous = entries[name]
  if (
    previous?.name === name &&
    previous.version === version &&
    previous.source === source &&
    isDeepStrictEqual(previous.targets, targets) &&
    isDeepStrictEqual(previous.files, files)
  ) {
    return false
  }

  Object.defineProperty(entries, name, {
    value: { name, version, source, ...(targets && { targets }), installedAt: new Date().toISOString(), files },
    enumerable: true, writable: true, configurable: true,
  })
  return true
}
