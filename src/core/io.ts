import { createHash } from 'node:crypto'
import { lstatSync, realpathSync } from 'node:fs'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parse, type ParseError } from 'jsonc-parser'

import type { WriteFileResult } from './types'

export async function exists(targetPath: string): Promise<boolean> {
  try {
    await stat(targetPath)
    return true
  } catch {
    return false
  }
}

export async function ensureDir(targetPath: string): Promise<void> {
  await mkdir(targetPath, { recursive: true })
}

export function hashContent(content: string): string {
  return createHash('sha256').update(content).digest('hex')
}

export async function readTextIfExists(targetPath: string): Promise<string | null> {
  if (!(await exists(targetPath))) return null
  return readFile(targetPath, 'utf8')
}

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

export async function upsertTextFile(rootDir: string, relativePath: string, content: string): Promise<WriteFileResult> {
  const absolutePath = resolvePathWithinRoot(rootDir, relativePath)
  await ensureDir(path.dirname(absolutePath))

  const current = await readTextIfExists(absolutePath)
  if (current === content) {
    return { path: relativePath, changed: false, created: false }
  }

  await writeFile(absolutePath, content, 'utf8')
  return {
    path: relativePath,
    changed: true,
    created: current === null,
  }
}

export async function readJsonFile<T>(targetPath: string): Promise<T> {
  const raw = await readFile(targetPath, 'utf8')
  return JSON.parse(raw) as T
}

export async function readJsoncFile<T>(targetPath: string): Promise<T> {
  const raw = await readFile(targetPath, 'utf8')
  const errors: ParseError[] = []
  const parsed = parse(raw, errors, {
    allowTrailingComma: true,
    disallowComments: false,
  }) as T | undefined

  if (errors.length > 0 || parsed === undefined) {
    throw new Error(`Invalid JSONC file: ${targetPath}`)
  }

  return parsed
}

export async function writeJsonFile(targetPath: string, value: unknown): Promise<void> {
  const serialized = `${JSON.stringify(value, null, 2)}\n`
  await ensureDir(path.dirname(targetPath))
  await writeFile(targetPath, serialized, 'utf8')
}

export function sortRecord<T extends Record<string, unknown>>(value: T): T {
  const sortedEntries = Object.entries(value).sort(([left], [right]) => left.localeCompare(right))
  return Object.fromEntries(sortedEntries) as T
}
