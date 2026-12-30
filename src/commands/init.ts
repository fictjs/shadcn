import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'

import colors from 'picocolors'
import semver from 'semver'

import { transformJsx } from '../../packages/registry/src/javascript'
import { configureDesign, designFonts } from '../../packages/styles/src/design'
import { developmentOnly } from '../core/dependency'
import { rewriteDesignCss } from '../core/design-css'
import { CN_PACKAGE, CONFIG_FILE, DEV_DEPENDENCIES, RUNTIME_DEPENDENCIES } from '../core/constants'
import { ensureConfigFile, loadConfig, loadLock } from '../core/config'
import { exists, hashContent, patchJsonc, readJsonFile, readTextIfExists, resolvePathWithinRoot, upsertTextFile } from '../core/io'
import { projectLanguageConfig, projectSourcePath } from '../core/language'
import { detectKitProject } from '../core/kit'
import { getAliasPathKey, getAliasPathTarget, getTailwindContentGlobs, getTsconfigTarget } from '../core/layout'
import { detectPackageManager, findProjectRoot, runPackageManagerInstall } from '../core/project'
import {
  createCnUtility,
  createGlobalsCss,
  createPostcssConfig,
  createTailwindConfig,
  type TailwindConfigModuleFormat,
  createTsconfigPathPatch,
  createVariantsUtility,
  patchTailwindConfig,
} from '../core/templates'
import { installPlan } from './install'
import { planInstallation } from './plan'
import type { FictcnConfig, InitOptions } from '../core/types'

export async function runInit(options: InitOptions = {}): Promise<void> {
  if (options.template !== undefined || options.name !== undefined || options.monorepo) {
    const { createProject } = await import('./create')
    return createProject(options, initialize)
  }
  await initialize(options)
}

async function initialize(options: InitOptions) {
  const log = (message: string) => { if (!options.silent) console.log(message) }
  const cwd = options.cwd ?? process.cwd()
  const projectRoot = await findProjectRoot(cwd)
  const previous = await loadConfig(projectRoot)
  const initialized = await exists(resolvePathWithinRoot(projectRoot, CONFIG_FILE))
  const kit = initialized ? undefined : await detectKitProject(projectRoot)
  if (kit) previous.aliases = { ...previous.aliases, base: '~' }
  if (kit?.upgradeTailwind) previous.css = 'src/styles.css'
  const config: FictcnConfig = { ...previous, ...configureDesign(previous, options) }
  if (initialized && options.tsx !== undefined && options.tsx !== (previous.tsx ?? true)) {
    throw new Error('Choose JavaScript or TypeScript when initializing a new project. Existing files cannot be converted in place.')
  }
  const jsProject = !initialized && options.tsx === undefined && (kit?.entryFile.endsWith('.js') ||
    await exists(resolvePathWithinRoot(projectRoot, 'jsconfig.json')) &&
    !await exists(resolvePathWithinRoot(projectRoot, 'tsconfig.json')))
  if (!initialized && (options.tsx === false || jsProject)) {
    config.tsx = false
    if (!await exists(resolvePathWithinRoot(projectRoot, config.tailwindConfig))) {
      config.tailwindConfig = 'tailwind.config.js'
    }
  }
  if (options.cssVariables !== undefined && (previous.cssVariables ?? true) !== options.cssVariables) {
    config.cssVariables = options.cssVariables
  }
  if (initialized && !isDeepStrictEqual(config, previous)) {
    throw new Error('Use fictcn apply to change the design of an initialized project.')
  }
  const dryRun = Boolean(options.dryRun)
  const force = Boolean(options.force)
  const replaceStyles = force || Boolean(kit?.upgradeTailwind)
  const components = [...(options.components ?? [])]
  if (options.reinstall) {
    const lock = await loadLock(projectRoot)
    components.push(...Object.keys(lock.components), ...Object.keys(lock.blocks), ...Object.keys(lock.themes))
  }
  const add = { cwd: projectRoot, components, dryRun, silent: options.silent, skipInstall: options.skipInstall }
  const plan = components.length ? await planInstallation(add, 'all', config) : null
  const relativeConfig = path.posix.relative(path.posix.dirname(config.css), config.tailwindConfig)
  const configImport = relativeConfig.startsWith('../') ? relativeConfig : `./${relativeConfig}`
  const css = createGlobalsCss(configImport)
  let styledCss = css
  if (config.design) {
    const existing = await readTextIfExists(resolvePathWithinRoot(projectRoot, config.css))
    const base = existing === null || replaceStyles ? css : (await upgradeLegacyStylesheet(projectRoot, existing, css)) ?? existing
    styledCss = rewriteDesignCss(base, previous.design, config.design, { force, allowMissing: true })
  }

  if (kit?.needsImport) log(colors.yellow(`Import './${path.posix.relative('src', config.css)}' from ${kit.entryFile} to load the theme.`))
  if (kit?.upgradeTailwind) log('Upgrading the default Kit stylesheet and PostCSS plugin to Tailwind CSS 4.')
  if (!dryRun) {
    await ensureConfigFile(projectRoot, config)
    if (kit?.client) await upsertTextFile(projectRoot, kit.entryFile, kit.client)
    if (kit?.upgradeTailwind) {
      await upsertTextFile(projectRoot, 'postcss.config.cjs', createPostcssConfig('cjs'))
      await upsertTextFile(projectRoot, config.tailwindConfig, createTailwindConfig([
        './index.html', './src/**/*.{ts,tsx,js,jsx}', ...getTailwindContentGlobs(config),
      ]))
    }
    if (config.design) {
      await upsertTextFile(projectRoot, config.css, styledCss)
    } else {
      await writeScaffoldFile(projectRoot, config.css, css, replaceStyles, log, current =>
        upgradeLegacyStylesheet(projectRoot, current, css),
      )
    }
    for (const [name, source] of [['cn.ts', createCnUtility()], ['variants.ts', createVariantsUtility()]] as const) {
      const file = projectSourcePath(path.posix.join(config.libDir, name), config)
      const content = config.tsx === false ? transformJsx(source, { file: name }) : source
      await writeScaffoldFile(projectRoot, file, content, force, log)
    }
  }

  await ensureTsconfigAlias(projectRoot, config, dryRun, log)
  await ensureTailwindConfig(projectRoot, config, dryRun)
  await ensurePostcssConfig(projectRoot, dryRun)

  const fonts = designFonts(config.design ?? {}).map(font => font.dependency)
  const runtime = new Set([...RUNTIME_DEPENDENCIES.map(name => name === 'cn' ? CN_PACKAGE : name), ...fonts, ...(plan?.dependencies ?? [])])
  const devDependencies = developmentOnly(runtime, [...DEV_DEPENDENCIES, ...(plan?.devDependencies ?? [])])
  if (!options.skipInstall && !dryRun) {
    const packageManager = await detectPackageManager(projectRoot)

    log(colors.cyan(`Installing dependencies via ${packageManager}...`))
    await runPackageManagerInstall(packageManager, projectRoot, [...runtime], false, options.silent)
    const kitPostcss = kit?.upgradeTailwind || initialized && config.css === 'src/styles.css' &&
      await readTextIfExists(resolvePathWithinRoot(projectRoot, 'postcss.config.cjs')) === createPostcssConfig('cjs')
    const dev = kitPostcss
      ? devDependencies.map(name => name === 'tailwindcss' || name === '@tailwindcss/postcss' ? name + '@^4' : name)
      : devDependencies
    await runPackageManagerInstall(packageManager, projectRoot, dev, true, options.silent)
  }

  if (plan) {
    // The preflight ran before the globals file was created or upgraded. Add
    // theme imports to its final contents without discarding the scaffold.
    if (plan.stylesheet && !dryRun) plan.stylesheet = await plan.readStylesheet()
    await installPlan(plan, { ...add, skipInstall: true })
  }

  if (dryRun) {
    log(colors.green('fictcn init dry-run completed. No files were written.'))
  } else {
    log(colors.green('fictcn init completed.'))
  }
  return { dependencies: [...runtime], devDependencies }
}

// Match the published 0.4.2 scaffold exactly, apart from line endings and theme imports.
const LEGACY_GLOBALS_HASH = '2ee44156ef524adadf79732f19c891ff3de31afee7cf2a15d5dd9d0d00c997ed'

const GLOBALS_060_HASH = '492b627fa1eab38e145add48a68e4780064001cd1049372fa0de1c7f25c118fb'

async function upgradeLegacyStylesheet(projectRoot: string, current: string, css: string): Promise<string | null> {
  const normalized = current.replace(/\r\n/g, '\n')
  // Match only the unmodified 0.6 scaffold, with its own exact @config path.
  // A user may already have customized a palette or added handwritten rules.
  const themeImports = normalized.match(/^(?:@import "\.{1,2}\/[^"\n]+";\n)+/)?.[0] ?? ''
  const header = css.slice(0, css.indexOf('@theme inline {'))
  const stylesheet = normalized.slice(themeImports.length)
  if (stylesheet.startsWith(header) && hashContent(stylesheet.slice(header.length)) === GLOBALS_060_HASH) {
    const upgraded = themeImports + css
    return current.includes('\r\n') ? upgraded.replace(/\n/g, '\r\n') : upgraded
  }
  const entry = '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n'
  if (!normalized.startsWith(entry)) return null
  const rest = normalized.slice(entry.length)
  const imports = rest.match(/^(?:@import "\.{1,2}\/[^"\n]+";\n)+/)?.[0] ?? ''
  if (hashContent(entry + rest.slice(imports.length)) !== LEGACY_GLOBALS_HASH) return null

  // Only migrate the old directives if the project already opted into Tailwind 4.
  const manifest = await readJsonFile<{
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
  }>(path.join(projectRoot, 'package.json')).catch(() => null)
  const tailwind = manifest?.devDependencies?.tailwindcss ?? manifest?.dependencies?.tailwindcss
  if (!tailwind || !semver.validRange(tailwind) || !semver.subset(tailwind, '^4.0.0')) return null

  const next = imports + css
  return current.includes('\r\n') ? next.replace(/\n/g, '\r\n') : next
}

async function writeScaffoldFile(
  projectRoot: string,
  relativePath: string,
  content: string,
  force: boolean,
  log: (message: string) => void,
  upgrade?: (current: string) => Promise<string | null>,
): Promise<void> {
  const current = await readTextIfExists(resolvePathWithinRoot(projectRoot, relativePath))
  if (!force && current !== null && current !== content) {
    const next = await upgrade?.(current)
    if (next) {
      await upsertTextFile(projectRoot, relativePath, next)
      log(colors.green(`Upgraded ${relativePath} for Tailwind 4.`))
    } else {
      log(colors.yellow(`Skipped existing file ${relativePath}; rerun with --force to overwrite.`))
    }
    return
  }

  await upsertTextFile(projectRoot, relativePath, content)
}

async function ensureTsconfigAlias(projectRoot: string, config: FictcnConfig, dryRun: boolean, log: (message: string) => void): Promise<void> {
  const aliasPathKey = getAliasPathKey(config.aliases.base)
  const aliasPathTarget = getAliasPathTarget(config)
  const languageConfig = await projectLanguageConfig(projectRoot, config.tsx)
  const tsconfigPath = resolvePathWithinRoot(projectRoot, languageConfig)
  const existing = await readTextIfExists(tsconfigPath)

  if (existing === null) {
    const fallback = {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'Bundler',
        jsx: 'preserve',
        jsxImportSource: 'fict',
        strict: true,
        ...(config.tsx === false && { allowJs: true }),
        noEmit: true,
        paths: {
          [aliasPathKey]: [getTsconfigTarget(aliasPathTarget)],
        },
      },
    }
    if (!dryRun) {
      await upsertTextFile(projectRoot, languageConfig, `${JSON.stringify(fallback, null, 2)}\n`)
    }
    return
  }

  const patched = createTsconfigPathPatch(existing, aliasPathKey, aliasPathTarget)
  if (patched === null) {
    log(colors.yellow(`Warning: could not patch ${languageConfig} automatically.`))
    return
  }

  if (!dryRun) {
    const content = config.tsx === false && languageConfig === 'tsconfig.json'
      ? patchJsonc(patched, ['compilerOptions', 'allowJs'], true) : patched
    await upsertTextFile(projectRoot, languageConfig, content)
  }
}

async function ensureTailwindConfig(projectRoot: string, config: FictcnConfig, dryRun: boolean): Promise<void> {
  const contentGlobs = getTailwindContentGlobs(config)
  const tailwindConfigPath = config.tailwindConfig
  const absolutePath = resolvePathWithinRoot(projectRoot, tailwindConfigPath)
  const packageType = await readPackageModuleType(projectRoot)
  const defaultModuleFormat = inferTailwindModuleFormatFromPath(tailwindConfigPath, packageType)
  const current = await readTextIfExists(absolutePath)
  if (current === null) {
    if (!dryRun) {
      const source = createTailwindConfig(contentGlobs, defaultModuleFormat)
      const content = defaultModuleFormat === 'esm' && /\.[cm]?js$/i.test(tailwindConfigPath)
        ? transformJsx(source, { file: 'tailwind.config.ts' }) : source
      await upsertTextFile(projectRoot, tailwindConfigPath, content)
    }
    return
  }

  const moduleFormat = detectTailwindModuleFormatFromContent(current) ?? defaultModuleFormat
  if (!dryRun) {
    await upsertTextFile(projectRoot, tailwindConfigPath, patchTailwindConfig(current, contentGlobs, moduleFormat))
  }
}

async function ensurePostcssConfig(projectRoot: string, dryRun: boolean): Promise<void> {
  const candidates = ['postcss.config.js', 'postcss.config.mjs', 'postcss.config.cjs']

  for (const candidate of candidates) {
    if (await exists(path.resolve(projectRoot, candidate))) {
      return
    }
  }

  if (!dryRun) {
    await upsertTextFile(projectRoot, 'postcss.config.mjs', createPostcssConfig())
  }
}

async function readPackageModuleType(projectRoot: string): Promise<'module' | 'commonjs' | undefined> {
  const packageJsonPath = path.resolve(projectRoot, 'package.json')
  if (!(await exists(packageJsonPath))) {
    return undefined
  }

  try {
    const packageJson = await readJsonFile<{ type?: string }>(packageJsonPath)
    if (packageJson.type === 'module') return 'module'
    if (packageJson.type === 'commonjs') return 'commonjs'
  } catch {
    return undefined
  }

  return undefined
}

function inferTailwindModuleFormatFromPath(
  tailwindConfigPath: string,
  packageType: 'module' | 'commonjs' | undefined,
): TailwindConfigModuleFormat {
  const normalized = tailwindConfigPath.toLowerCase()

  if (normalized.endsWith('.cjs') || normalized.endsWith('.cts')) {
    return 'cjs'
  }
  if (normalized.endsWith('.mjs') || normalized.endsWith('.mts') || normalized.endsWith('.ts')) {
    return 'esm'
  }
  if (normalized.endsWith('.js')) {
    return packageType === 'module' ? 'esm' : 'cjs'
  }

  return packageType === 'module' ? 'esm' : 'cjs'
}

function detectTailwindModuleFormatFromContent(content: string): TailwindConfigModuleFormat | null {
  if (/\bmodule\.exports\b/.test(content) || /\brequire\s*\(/.test(content)) {
    return 'cjs'
  }
  if (/\bexport\s+default\b/.test(content) || /\bimport\s+/.test(content)) {
    return 'esm'
  }
  return null
}
