import renderChildSource from '../../../packages/primitives/src/render-child.ts?raw'
import type { RegistryEntry, RegistryTemplateFile, TemplateContext } from '../types'

// Keep small slotted components self-contained. Importing a separate helper
// through the registry would change lock ownership and add a file even when
// an application keeps an existing button instead of installing our version.
export const renderTarget = renderChildSource.replace(/^export /gm, '').trim()

// The CLI embeds the same TSX that the standalone primitives build consumes.
// Resolve local imports only at installation time, with the consuming project's layout.
export function sourceFile(path: string, source: string): RegistryTemplateFile {
  return {
    path,
    content: context => source
      .replace("import { renderChild, type RenderTarget } from '@fictjs/shadcn-primitives/render-element'", renderTarget)
      .replace("export { renderChild, type RenderTarget } from './render-child'", renderChildSource.trim())
      .replace(
        /\bfrom (['"])(@\/(?:components\/ui|lib)\/|@fictjs\/shadcn-primitives\/)([\w/-]+)\1/g,
        (_, _quote, prefix: string, name: string) => 'from ' + JSON.stringify(resolveImport(context, prefix, name)),
      ),
  }
}

function resolveImport(context: TemplateContext, prefix: string, name: string) {
  if (prefix === '@/components/ui/') return context.uiImport(name)
  const directory = prefix === '@/lib/' ? '' : 'primitives/'
  return context.aliasFor(`${context.config.libDir}/${directory}${name}`)
}

type SourceOptions = Partial<Pick<RegistryEntry, 'dependencies' | 'registryDependencies' | 'version'>> & {
  path?: string
  files?: RegistryTemplateFile[]
}

export function slottedControl(name: string, primitive: string, slot: string, directionHook?: string) {
  const setup = directionHook ? `\n  const direction = ${directionHook}()` : ''
  const direction = directionHook ? ' dir={direction()}' : ''
  return `export function ${name}(props: Parameters<typeof ${primitive}>[0] & RenderTarget) {${setup}
  const { render, asChild, children, ...rest } = props
  return (
    <${primitive} data-slot='${slot}' asChild={asChild || render != null}${direction} {...rest}>
      {renderChild(render, () => children)}
    </${primitive}>
  )
}`
}

export function componentSource(name: string, description: string, source: string, options: SourceOptions = {}): RegistryEntry {
  return {
    name,
    description,
    version: options.version ?? '0.7.0',
    type: 'ui-component',
    dependencies: options.dependencies ?? [],
    registryDependencies: options.registryDependencies ?? [],
    files: [
      sourceFile(options.path ?? `{{componentsDir}}/${name}.tsx`, source),
      ...options.files ?? [],
    ],
  }
}

/** Built-in recipes use the same import paths as examples. Resolve aliases after
 * collecting their direct registry dependencies, including custom directories. */
export function blockSource(
  name: string,
  description: string,
  source: string,
  dependencies: string[] = [],
  companions: Record<string, string> = {},
): RegistryEntry {
  const modules = [source, ...Object.values(companions)]
  const imported = modules.flatMap(code => [...code.matchAll(/\bfrom ['"]@\/(?:(?:components\/ui|lib\/hooks)\/([\w-]+)|lib\/((?:example|component)-icons))['"]/g)]
    .map(([, component, icons]) => component ?? icons))
  return {
    name,
    type: 'block',
    version: '0.7.0',
    description,
    dependencies,
    registryDependencies: [...new Set(imported)].sort(),
    files: [
      sourceFile('{{blocksDir}}/' + name + '.tsx', source.trim() + '\n'),
      ...Object.entries(companions).map(([suffix, code]) => sourceFile('{{blocksDir}}/' + name + '-' + suffix, code)),
    ],
  }
}
