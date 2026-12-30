export { assertPackageSpec } from '../../packages/registry/src/dependency'

export function packageName(spec: string) {
  const version = spec.indexOf('@', 1)
  return version < 0 ? spec : spec.slice(0, version)
}

// An item can share a tool with a runtime dependency of another item. Never
// downgrade the runtime dependency to dev-only, even when its version differs.
export function developmentOnly(runtime: Iterable<string>, tools: Iterable<string>) {
  const names = new Set(Array.from(runtime, packageName))
  return [...new Set(tools)].filter(spec => !names.has(packageName(spec)))
}
