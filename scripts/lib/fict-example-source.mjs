import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const segmentPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function loadFictExampleSource({ exampleRoot, componentName, previewName }) {
  assertSafeSegment(componentName, 'component name')
  assertSafeSegment(previewName, 'preview name')

  const directSourcePath = path.join(exampleRoot, componentName, `${previewName}.tsx`)
  const sourcePaths = fs.existsSync(directSourcePath)
    ? [directSourcePath]
    : findSharedSourcePaths(exampleRoot, previewName)
  if (sourcePaths.length === 0) {
    return null
  }
  if (sourcePaths.length > 1) {
    throw new Error(`Multiple curated sources found for ${previewName}: ${sourcePaths.join(', ')}`)
  }

  const [sourcePath] = sourcePaths
  const content = fs.readFileSync(sourcePath, 'utf8').trimEnd()
  validateFictExampleSource(content, sourcePath)
  return `${content}\n`
}

// Only these exact external entry points are distributed in example source.
const packages = new Map([
  ['@tanstack/table-core', '@tanstack/table-core@9.0.0'],
  ['@fictjs/hooks', '@fictjs/hooks@0.32.0'],
  ['@fictjs/id', '@fictjs/id@^0.5.0'],
  ['@shadcn/helpers/ai-sdk', '@shadcn/helpers@0.3.0'],
  ['ai/ui', 'ai@7.1.22'],
  ['lucide', 'lucide@0.474.0'],
  ['zod', 'zod@^4.1.8'],
  ['valibot', 'valibot@1.5.0'],
])

function imports(content) {
  return ts.preProcessFile(content, true, true).importedFiles.map(file => file.fileName)
}

export function extractFictPackageDependencies(content) {
  return [...new Set(imports(content).map(id => packages.get(id)).filter(Boolean))].sort()
}

function publicEntry(id) {
  if (id === '@/lib/component-icons') return 'component-icons'
  if (id === '@/lib/example-icons') return 'example-icons'
  if (id === '@/lib/utils') return 'utils'
  if (id === '@/lib/primitives/overlay-branches') return 'overlay-branches'
  if (id === '@/lib/primitives/aria-selection') return 'aria-selection'
  if (id === '@/lib/primitives/render-element') return 'render-element'
  return /^@\/(?:components\/ui|lib\/hooks)\/([a-z0-9-]+)$/.exec(id)?.[1]
}

export function extractFictRegistryDependencies(content) {
  const dependencies = new Set()
  for (const id of imports(content)) {
    const name = publicEntry(id)
    if (name) dependencies.add(name)
  }
  return [...dependencies].sort()
}

// Check what a reader gets from these commands alone. The full gallery
// installs every component together and could otherwise mask missing imports.
export function missingUsageDependencies(content, entries, installed, packages = []) {
  const available = new Set()
  function packageName(spec) {
    const version = spec.lastIndexOf('@')
    return version > 0 ? spec.slice(0, version) : spec
  }
  const modules = new Set(packages.map(packageName))
  function collect(name) {
    if (available.has(name)) return
    const item = entries.get(name)
    if (!item) throw new Error('Unknown Usage dependency: ' + name)
    available.add(name)
    for (const dependency of item.registryDependencies ?? []) collect(dependency)
    for (const spec of item.dependencies ?? []) modules.add(packageName(spec))
  }
  installed.forEach(collect)
  const registryDependencies = extractFictRegistryDependencies(content).filter(name => !available.has(name))
  registryDependencies.forEach(collect)
  const dependencies = extractFictPackageDependencies(content).filter(spec => !modules.has(packageName(spec)))
  return { registryDependencies, dependencies }
}

export function extractFictRegistryExports(content) {
  const exports = new Set()
  for (const match of content.matchAll(/\bexport\s+(?:default\s+)?(?:async\s+)?(?:function|const|class|interface|type)\s+([A-Za-z_$][\w$]*)|\bexport\s*(?:type\s+)?\{([^}]+)\}/g)) {
    if (match[1]) exports.add(match[1])
    if (!match[2]) continue
    for (const specifier of match[2].split(',')) {
      const names = specifier.trim().replace(/^type\s+/, '').split(/\s+as\s+/)
      const exportedName = names.at(-1)?.trim()
      if (exportedName) exports.add(exportedName)
    }
  }
  return exports
}

export function validateFictRegistryImports(content, registryExports, sourcePath = 'Fict example source') {
  for (const match of content.matchAll(/\bimport\s*\{([^}]+)\}\s*from\s*["'](@\/[^"']+)["']/g)) {
    const [, specifiers, id] = match
    const componentName = publicEntry(id)
    if (!componentName) continue
    const availableExports = registryExports.get(componentName)
    if (!availableExports) {
      throw new Error(`${sourcePath} imports unknown registry component: ${componentName}`)
    }
    for (const specifier of specifiers.split(',')) {
      const importedName = specifier.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]?.trim()
      if (importedName && !availableExports.has(importedName)) {
        throw new Error(`${sourcePath} imports ${componentName}.${importedName}, which is not exported by the Fict registry.`)
      }
    }
  }
}

export function validateFictExampleSource(content, sourcePath = 'Fict example source') {
  if (!content.trim()) {
    throw new Error(`${sourcePath} is empty.`)
  }
  if (!/export default function\s+[A-Za-z_$][\w$]*\s*\(/.test(content)) {
    throw new Error(`${sourcePath} must export a named default function.`)
  }

  const forbiddenPatterns = [
    [/^["']use client["'];?$/m, 'React client directive'],
    [/\bfrom\s+["']react["']/, 'React import'],
    [/\bfrom\s+["'](?:lucide-react|@tabler\/icons-react)["']/, 'React icon import'],
    [/\bfrom\s+["']next(?:\/[^"']*)?["']/, 'Next.js import'],
    [/\bfrom\s+["'](?:recharts|react-day-picker(?:\/[^"']*)?|input-otp|@tanstack\/react-table|react-textarea-autosize)["']/, 'React-only package import'],
    [/\bfrom\s+["']@\/(?:examples|registry)\//, 'upstream website import'],
    [/\bfrom\s+["']@\/components\/(?!ui\/)/, 'website-internal component import'],
    [/\bclassName=/, 'React className attribute'],
    [/\b(?:useState|useEffect|useMemo|useCallback)\s*\(/, 'React hook'],
  ]

  for (const [pattern, label] of forbiddenPatterns) {
    if (pattern.test(content)) {
      throw new Error(`${sourcePath} contains a ${label}; examples must use Fict syntax.`)
    }
  }
  for (const id of imports(content)) {
    if (id === 'fict' || packages.has(id) || publicEntry(id)) continue
    if (id.startsWith('./') || id.startsWith('../')) continue
    throw new Error(`${sourcePath} contains a non-registry package import (${id}); examples must use Fict syntax.`)
  }
}

function assertSafeSegment(value, label) {
  if (!segmentPattern.test(value)) {
    throw new Error(`Invalid ${label}: ${value}`)
  }
}

function findSharedSourcePaths(exampleRoot, previewName) {
  if (!fs.existsSync(exampleRoot)) {
    return []
  }

  return fs.readdirSync(exampleRoot, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && segmentPattern.test(entry.name))
    .map(entry => path.join(exampleRoot, entry.name, `${previewName}.tsx`))
    .filter(sourcePath => fs.existsSync(sourcePath))
}
