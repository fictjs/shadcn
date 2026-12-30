import { validRange } from 'semver'

// Only npm registry packages and aliases are installable from a registry
// manifest. Never pass a package manager flag, path or arbitrary URL as a name.
const name = /^(?:@[a-z0-9~][\w.~-]*\/)?[a-z0-9~][\w.~-]*(?:@(.+))?$/i
const tag = /^[a-z0-9][\w.-]*$/i

export function assertPackageSpec(spec: string): void {
  const match = name.exec(spec)
  const version = match?.[1]
  if (match && !version) return
  if (version && version.startsWith('npm:')) {
    const target = version.slice(4)
    if (!target.includes(':')) return assertPackageSpec(target)
  }
  if (version && (tag.test(version) || (/^[\w.*+^=~<>| -]+$/.test(version) && validRange(version)))) return
  throw new Error(`Invalid registry package dependency: ${JSON.stringify(spec)}`)
}
