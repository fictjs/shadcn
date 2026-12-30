import { lstatSync, realpathSync } from 'node:fs'
import path from 'node:path'

export function resolvePathWithinRoot(rootDir: string, targetPath: string): string {
  const absoluteRoot = path.resolve(rootDir)
  const absolutePath = path.resolve(absoluteRoot, targetPath)
  const relative = path.relative(absoluteRoot, absolutePath)
  const outside = (name: string) => name === '..' || name.startsWith('..' + path.sep) || path.isAbsolute(name)
  const invalid = () => new Error(`Resolved path escapes project root: ${targetPath}`)
  if (outside(relative)) throw invalid()

  // A new destination can still have an existing symlinked parent. Allow
  // aliases within this project, including when cwd itself is a symlink.
  let current = absoluteRoot
  for (const segment of relative.split(path.sep)) {
    current = path.join(current, segment)
    const info = lstatSync(current, { throwIfNoEntry: false })
    if (!info) break
    if (!info.isSymbolicLink()) continue
    let resolved: string
    try {
      resolved = realpathSync.native(current)
    } catch {
      throw new Error(`Cannot resolve project symlink: ${targetPath}`)
    }
    if (outside(path.relative(realpathSync.native(absoluteRoot), resolved))) throw invalid()
  }
  return absolutePath
}
