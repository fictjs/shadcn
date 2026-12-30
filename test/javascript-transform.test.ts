import { parse } from '@babel/parser'
import { expect, it } from 'vitest'
import { javascriptPath } from '../packages/registry/src/transform'
import { transformJsx } from '../src/utils'

it('emits JSX without types while preserving Fict macros and non-module strings', () => {
  const source = `import type { Color } from './colors.ts'
import { Button, type ButtonProps } from '@/button.tsx'
import { $state } from 'fict'
import 'vendor/module.ts'
import './style.css'
// See './demo.tsx' for usage.
export function Example(props: ButtonProps & { color?: Color }) {
  let count = $state<number>(0)
  return <Button {...props} onClick={() => count++}>{count} ./demo.tsx</Button>
}
export const loader = () => import('../data.ts')`
  const result = transformJsx(source)
  expect(() => parse(result, { sourceType: 'module', plugins: ['jsx'] })).not.toThrow()
  expect(result).not.toMatch(/Color|ButtonProps|colors\.ts|\btype\b/)
  expect(result).toContain("from '@/button.jsx'")
  expect(result).toContain("import 'vendor/module.ts'")
  expect(result).toContain("import('../data.js')")
  expect(result).toContain("// See './demo.tsx' for usage.")
  expect(result).toContain('let count = $state(0)')
  expect(result).toContain('<Button {...props} onClick={() => count++}>{count} ./demo.tsx</Button>')
})

it('preserves declaration files and transforms local module extensions without touching unrelated data', () => {
  expect(javascriptPath('foo.tsx')).toBe('foo.jsx')
  expect(javascriptPath('foo.mts')).toBe('foo.mjs')
  expect(javascriptPath('foo.cts')).toBe('foo.cjs')
  expect(javascriptPath('foo.d.ts')).toBe('foo.d.ts')
  expect(transformJsx('export type T = string', { file: 'foo.d.ts' })).toBe('export type T = string')
  expect(transformJsx('invalid source', { file: 'foo.css' })).toBe('invalid source')
  expect(transformJsx("export * from '~/ui.mts'", { file: 'lib.js', alias: '~' })).toBe("export * from '~/ui.mjs'")
  expect(transformJsx('const id = <T>(x: T) => x', { file: 'lib.ts' })).toBe('const id = (x) => x')
  expect(() => transformJsx('export const = {')).toThrow()
})
