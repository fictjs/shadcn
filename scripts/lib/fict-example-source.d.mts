export interface FictExampleSourceOptions {
  exampleRoot: string
  componentName: string
  previewName: string
}

export function loadFictExampleSource(options: FictExampleSourceOptions): string | null
export function extractFictPackageDependencies(content: string): string[]
export function extractFictRegistryDependencies(content: string): string[]
export function missingUsageDependencies(
  content: string,
  entries: Map<string, { registryDependencies?: string[]; dependencies?: string[] }>,
  installed: string[],
  packages?: string[],
): { registryDependencies: string[]; dependencies: string[] }
export function extractFictRegistryExports(content: string): Set<string>
export function validateFictRegistryImports(
  content: string,
  registryExports: Map<string, Set<string>>,
  sourcePath?: string,
): void
export function validateFictExampleSource(content: string, sourcePath?: string): void
