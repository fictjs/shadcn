import { createRequire } from 'node:module'
import type * as Sucrase from 'sucrase'
import { rewriteModuleSpecifiers } from './module-specifiers'

const declaration = /\.d\.[cm]?ts$/i

export function javascriptPath(file: string) {
  if (declaration.test(file)) return file
  return file.replace(/\.([cm]?)ts(x?)$/i, '.$1js$2')
}

// Keep JSX and Fict macros intact for the application's compiler. Only load
// the type eraser when generating JavaScript, never for ordinary TS projects.
export function transformJsx(source: string, { file = 'source.tsx', alias = '@' }: {
  file?: string; alias?: string
} = {}): string {
  if (declaration.test(file) || !/\.[cm]?[jt]sx?$/i.test(file)) return source
  const base = alias.replace(/\/\*?$/, '') + '/'
  const imports = /\.[cm]?tsx?['"]/.test(source) ? rewriteModuleSpecifiers(source, file, id => {
    if (id.startsWith('./') || id.startsWith('../') || id.startsWith(base)) {
      const next = javascriptPath(id)
      if (id !== next) return next
    }
  }) : source
  if (javascriptPath(file) === file) return imports
  const { transform }: typeof Sucrase = createRequire(__filename)('sucrase')
  return transform(imports, {
    filePath: file,
    transforms: /x$/i.test(file) ? ['typescript', 'jsx'] : ['typescript'],
    jsxRuntime: 'preserve',
    disableESTransforms: true,
  }).code
}
