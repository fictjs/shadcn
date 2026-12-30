import { isBuiltinNamespace, registryConfigSchema, type RegistryConfig } from '../../packages/registry/src/namespace'
import { assertRegistryItems } from '../registry/addresses'
import { validateDesign } from '../../packages/styles/src/design'
import { componentStyles, isComponentStyle } from './styles'
import { CONFIG_FILE, DEFAULT_CONFIG, LOCK_FILE, DEFAULT_LOCK } from './constants'
import { exists, patchJsonc, readTextIfExists, upsertTextFile, readJsonFile, readJsoncFile, resolvePathWithinRoot, sortRecord, writeJsonFile } from './io'
import type { FictcnConfig, FictcnLock } from './types'

export async function getPackageJsonRegistries(projectRoot: string): Promise<RegistryConfig> {
  const file = resolvePathWithinRoot(projectRoot, 'package.json')
  if (!(await exists(file))) return {}
  // A partially scaffolded package can still use fictcn.json and the CJS
  // fallback in init. Validate any declared registry map separately below.
  const pkg = await readJsoncFile<unknown>(file).catch(() => null)
  if (!isPlainObject(pkg) || pkg.registries === undefined) return {}
  const errors = validateConfig({ registries: pkg.registries }, 'partial')
  if (errors.length) throw createConfigValidationError(file, errors)
  return pkg.registries as RegistryConfig
}

// Do not serialize inherited endpoints (including authentication templates) into
// a new fictcn.json. Otherwise later changes in package.json would never win.
export async function projectConfigDefaults(projectRoot: string, config: FictcnConfig) {
  if (!config.registries) return config
  const inherited = await getPackageJsonRegistries(projectRoot)
  const next = { ...config, registries: { ...config.registries } }
  for (const key of Object.keys(inherited)) {
    if (JSON.stringify(inherited[key]) === JSON.stringify(next.registries[key])) delete next.registries[key]
  }
  if (!Object.keys(next.registries).length) Reflect.deleteProperty(next, 'registries')
  return next
}

export async function loadConfig(projectRoot: string): Promise<FictcnConfig> {
  const inherited = await getPackageJsonRegistries(projectRoot)
  const defaults = { ...DEFAULT_CONFIG, ...(Object.keys(inherited).length && { registries: inherited }) }
  const configPath = resolvePathWithinRoot(projectRoot, CONFIG_FILE)
  if (!(await exists(configPath))) {
    return defaults
  }

  const rawConfig = await readJsoncFile<unknown>(configPath)
  return mergeProjectConfig(defaults, rawConfig, configPath)
}

export function mergeProjectConfig(defaults: FictcnConfig, rawConfig: unknown, configPath = 'config'): FictcnConfig {
  const partialValidationErrors = validateConfig(rawConfig, 'partial')
  if (partialValidationErrors.length > 0) {
    throw createConfigValidationError(configPath, partialValidationErrors)
  }

  const config = rawConfig as Partial<FictcnConfig>
  const mergedConfig = {
    ...defaults,
    ...config,
    ...(config.registries && { registries: { ...defaults.registries, ...config.registries } }),
    aliases: {
      ...defaults.aliases,
      ...config.aliases,
    },
  }

  const fullValidationErrors = validateConfig(mergedConfig, 'full')
  if (fullValidationErrors.length > 0) {
    throw createConfigValidationError(configPath, fullValidationErrors)
  }

  return mergedConfig
}

export async function ensureConfigFile(projectRoot: string, config: FictcnConfig): Promise<void> {
  const configPath = resolvePathWithinRoot(projectRoot, CONFIG_FILE)
  if (await exists(configPath)) return
  await saveConfig(projectRoot, await projectConfigDefaults(projectRoot, config))
}

export async function saveConfig(projectRoot: string, config: FictcnConfig): Promise<void> {
  const configPath = resolvePathWithinRoot(projectRoot, CONFIG_FILE)
  await writeJsonFile(configPath, {
    ...config,
    aliases: sortRecord(config.aliases),
  })
}

export async function saveRegistryItems(root: string, config: FictcnConfig, addresses?: Map<string, string>) {
  if (!addresses?.size) return
  const entries = [...addresses].filter(([name, url]) => config.registryItems?.[name] !== url)
  if (!entries.length) return
  const current = await readTextIfExists(resolvePathWithinRoot(root, CONFIG_FILE))
  let text = current ?? JSON.stringify(config, null, 2) + '\n'
  for (const [name, url] of entries) text = patchJsonc(text, ['registryItems', name], url)
  await upsertTextFile(root, CONFIG_FILE, text)
}

export async function loadLock(projectRoot: string): Promise<FictcnLock> {
  const lockPath = resolvePathWithinRoot(projectRoot, LOCK_FILE)
  if (!(await exists(lockPath))) {
    return {
      ...DEFAULT_LOCK,
      components: {},
      blocks: {},
      themes: {},
    }
  }

  const rawLock = await readJsonFile<unknown>(lockPath)
  const lockValidationErrors = validateLock(rawLock)
  if (lockValidationErrors.length > 0) {
    throw createLockValidationError(lockPath, lockValidationErrors)
  }

  const lock = rawLock as FictcnLock
  return {
    ...DEFAULT_LOCK,
    ...lock,
    components: lock.components ?? {},
    blocks: lock.blocks ?? {},
    themes: lock.themes ?? {},
  }
}

export async function saveLock(projectRoot: string, lock: FictcnLock): Promise<void> {
  const lockPath = resolvePathWithinRoot(projectRoot, LOCK_FILE)
  await writeJsonFile(lockPath, {
    ...lock,
    components: sortRecord(lock.components),
    blocks: sortRecord(lock.blocks),
    themes: sortRecord(lock.themes),
  })
}

type ValidationMode = 'partial' | 'full'

function validateConfig(value: unknown, mode: ValidationMode): string[] {
  if (!isPlainObject(value)) {
    return ['Expected an object at the top level.']
  }

  const errors: string[] = []
  const allowedTopLevelKeys = new Set([
    '$schema',
    'version',
    'style',
    'design',
    'cssVariables',
    'tsx',
    'componentsDir',
    'libDir',
    'css',
    'tailwindConfig',
    'registry',
    'registries',
    'registryItems',
    'aliases',
  ])

  for (const key of Object.keys(value)) {
    if (!allowedTopLevelKeys.has(key)) {
      errors.push(`Unknown field "${key}".`)
    }
  }

  validateStringField(value, '$schema', errors, {
    required: false,
    allowEmpty: false,
  })
  validateLiteralField(value, 'version', 1, errors, mode === 'full')
  if ((mode === 'full' || value.style !== undefined) && !isComponentStyle(value.style)) {
    const styles = ['tailwind-css-vars', ...componentStyles.map(style => style.name)]
    errors.push(`Field "style" must be one of ${styles.join(', ')}.`)
  }
  if (value.tsx !== undefined && typeof value.tsx !== 'boolean') {
    errors.push('Field "tsx" must be a boolean.')
  }
  if (value.cssVariables !== undefined && typeof value.cssVariables !== 'boolean') {
    errors.push('Field "cssVariables" must be a boolean.')
  }
  if (value.design !== undefined) {
    try {
      validateDesign(value.design)
    } catch (error) {
      errors.push(`Field "design": ${(error as Error).message}`)
    }
  }
  validateStringField(value, 'componentsDir', errors, { required: mode === 'full', allowEmpty: false })
  validateStringField(value, 'libDir', errors, { required: mode === 'full', allowEmpty: false })
  validateStringField(value, 'css', errors, { required: mode === 'full', allowEmpty: false })
  validateStringField(value, 'tailwindConfig', errors, { required: mode === 'full', allowEmpty: false })
  validateProjectRelativePathField(value, 'componentsDir', errors)
  validateProjectRelativePathField(value, 'libDir', errors)
  validateProjectRelativePathField(value, 'css', errors)
  validateProjectRelativePathField(value, 'tailwindConfig', errors)
  validateStringField(value, 'registry', errors, { required: mode === 'full', allowEmpty: false })
  validateRegistryField(value, errors)
  if (value.registryItems !== undefined) {
    try {
      assertRegistryItems(value.registryItems)
    } catch (error) {
      errors.push((error as Error).message)
    }
  }
  if (value.registries !== undefined) {
    const result = registryConfigSchema.safeParse(value.registries)
    if (!result.success) {
      errors.push('Field "registries" must map @namespaces to {name} URL templates or { url, params?, headers? }.')
    } else if (Object.keys(result.data).some(isBuiltinNamespace)) {
      errors.push('Field "registries" cannot override the built-in @fict or @shadcn namespaces.')
    }
  }

  const aliasesValue = value.aliases
  if (aliasesValue === undefined) {
    if (mode === 'full') {
      errors.push('Missing required field "aliases".')
    }
  } else if (!isPlainObject(aliasesValue)) {
    errors.push('Field "aliases" must be an object.')
  } else {
    const allowedAliasKeys = new Set(['base'])
    for (const key of Object.keys(aliasesValue)) {
      if (!allowedAliasKeys.has(key)) {
        errors.push(`Unknown field "aliases.${key}".`)
      }
    }

    validateStringField(aliasesValue, 'base', errors, {
      required: mode === 'full',
      allowEmpty: false,
      pathPrefix: 'aliases.',
    })
  }

  return errors
}

function validateStringField(
  value: Record<string, unknown>,
  key: string,
  errors: string[],
  options: {
    required: boolean
    allowEmpty: boolean
    pathPrefix?: string
  },
): void {
  const path = `${options.pathPrefix ?? ''}${key}`
  const fieldValue = value[key]
  if (fieldValue === undefined) {
    if (options.required) {
      errors.push(`Missing required field "${path}".`)
    }
    return
  }

  if (typeof fieldValue !== 'string') {
    errors.push(`Field "${path}" must be a string.`)
    return
  }

  if (!options.allowEmpty && fieldValue.trim().length === 0) {
    errors.push(`Field "${path}" cannot be empty.`)
  }
}

function validateLiteralField(
  value: Record<string, unknown>,
  key: string,
  expected: string | number,
  errors: string[],
  required: boolean,
): void {
  const fieldValue = value[key]
  if (fieldValue === undefined) {
    if (required) {
      errors.push(`Missing required field "${key}".`)
    }
    return
  }

  if (fieldValue !== expected) {
    errors.push(`Field "${key}" must be ${JSON.stringify(expected)}.`)
  }
}

function validateRegistryField(value: Record<string, unknown>, errors: string[]): void {
  const registry = value.registry
  if (registry === undefined || typeof registry !== 'string') {
    return
  }

  const trimmed = registry.trim()
  if (trimmed.length === 0 || trimmed === 'builtin') {
    return
  }

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    errors.push('Field "registry" must be "builtin" or a valid http(s)/file URL.')
    return
  }

  if (!['http:', 'https:', 'file:'].includes(parsed.protocol)) {
    errors.push('Field "registry" must be "builtin" or a valid http(s)/file URL.')
  }
}

function validateLock(value: unknown): string[] {
  if (!isPlainObject(value)) {
    return ['Expected an object at the top level.']
  }

  const errors: string[] = []
  const allowedTopLevelKeys = new Set(['$schema', 'version', 'registry', 'components', 'blocks', 'themes'])
  for (const key of Object.keys(value)) {
    if (!allowedTopLevelKeys.has(key)) {
      errors.push(`Unknown field "${key}".`)
    }
  }

  validateLiteralField(value, 'version', 1, errors, false)
  validateStringField(value, 'registry', errors, { required: false, allowEmpty: false })
  validateLockSection(value, 'components', errors)
  validateLockSection(value, 'blocks', errors)
  validateLockSection(value, 'themes', errors)

  return errors
}

function validateLockSection(
  value: Record<string, unknown>,
  section: 'components' | 'blocks' | 'themes',
  errors: string[],
): void {
  const sectionValue = value[section]
  if (sectionValue === undefined) {
    return
  }

  if (!isPlainObject(sectionValue)) {
    errors.push(`Field "${section}" must be an object.`)
    return
  }

  for (const [entryKey, entryValue] of Object.entries(sectionValue)) {
    const entryPrefix = `${section}.${entryKey}.`
    if (!isPlainObject(entryValue)) {
      errors.push(`Field "${section}.${entryKey}" must be an object.`)
      continue
    }

    validateStringField(entryValue, 'name', errors, { required: true, allowEmpty: false, pathPrefix: entryPrefix })
    validateStringField(entryValue, 'version', errors, { required: true, allowEmpty: false, pathPrefix: entryPrefix })
    validateStringField(entryValue, 'source', errors, { required: true, allowEmpty: false, pathPrefix: entryPrefix })
    validateStringField(entryValue, 'installedAt', errors, {
      required: true,
      allowEmpty: false,
      pathPrefix: entryPrefix,
    })

    const files = entryValue.files
    if (!isPlainObject(files)) {
      errors.push(`Field "${entryPrefix}files" must be an object.`)
      continue
    }

    if (entryValue.targets !== undefined) {
      if (!isPlainObject(entryValue.targets)) {
        errors.push(`Field "${entryPrefix}targets" must be an object.`)
      } else {
        for (const [from, to] of Object.entries(entryValue.targets)) {
          if (!from || typeof to !== 'string' || !to || !Object.hasOwn(files, to)) {
            errors.push(`Field "${entryPrefix}targets" must reference tracked files.`)
            continue
          }
          validateProjectRelativePathField({ from, to }, 'from', errors)
          validateProjectRelativePathField({ from, to }, 'to', errors)
        }
      }
    }
    for (const [filePath, hash] of Object.entries(files)) {
      if (typeof hash !== 'string' || hash.trim().length === 0) {
        errors.push(`Field "${entryPrefix}files.${filePath}" must be a non-empty string.`)
      }
    }
  }
}

function validateProjectRelativePathField(value: Record<string, unknown>, key: string, errors: string[]): void {
  const fieldValue = value[key]
  if (typeof fieldValue !== 'string') {
    return
  }

  const normalized = fieldValue.replaceAll('\\', '/').trim()
  if (normalized.length === 0) {
    return
  }

  if (normalized.startsWith('/') || /^[A-Za-z]:\//.test(normalized)) {
    errors.push(`Field "${key}" must be a project-relative path.`)
    return
  }

  const segments = normalized.split('/').filter(Boolean)
  if (segments.includes('..')) {
    errors.push(`Field "${key}" cannot contain parent-directory traversal ("..").`)
  }
}

function createConfigValidationError(configPath: string, errors: string[]): Error {
  return new Error(`Invalid ${CONFIG_FILE} at ${configPath}:\n${errors.map(error => `- ${error}`).join('\n')}`)
}

function createLockValidationError(lockPath: string, errors: string[]): Error {
  return new Error(`Invalid ${LOCK_FILE} at ${lockPath}:\n${errors.map(error => `- ${error}`).join('\n')}`)
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}
