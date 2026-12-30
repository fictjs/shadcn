import { expect, it } from 'vitest'
import { DEFAULT_CONFIG } from '../src/core/constants'
import { createTemplateContext, remapRegistryImports } from '../src/registry/context'
import { rewriteModuleSpecifiers } from '../src/registry/module-specifiers'

it('remaps static, dynamic and type imports without changing sample code', () => {
  const context = createTemplateContext({ ...DEFAULT_CONFIG, aliases: { base: '~' } })
  const source = `import /* shared */ { Button } from '@/components/ui/button'
import "@/lib/initialize"
export * from '@/components/blocks/dashboard-01'
export type { Task } from "@/lib/task"
type Item = import('@/lib/task').Task
const modal = import(/* vite */ '@/components/ui/dialog')
const legacy = require('@/lib/cn')
// import "@/lib/cn"
const code = "import { Button } from '@/components/ui/button'"
const label = <p>From the manual, import '@/lib/cn'</p>
`
  const actual = remapRegistryImports(source, context)
  expect(actual).toContain("from '~/components/ui/button'")
  expect(actual).toContain('import "~/lib/initialize"')
  expect(actual).toContain("export * from '~/components/blocks/dashboard-01'")
  expect(actual).toContain('from "~/lib/task"')
  expect(actual).toContain("import('~/lib/task').Task")
  expect(actual).toContain("import(/* vite */ '~/components/ui/dialog')")
  expect(actual).toContain("require('~/lib/cn')")
  expect(actual.slice(actual.indexOf('// import'))).toBe(source.slice(source.indexOf('// import')))
  expect(remapRegistryImports(source, context, 'readme.md')).toBe(source)
  expect(remapRegistryImports(actual, context)).toBe(actual)
})

it('preserves the quote style and escaping of relocated package files', () => {
  const input = `export * from 'a'
import "b"
import x = require('c')
`
  expect(rewriteModuleSpecifiers(input, 'demo.ts', id => "team's/" + id)).toBe(`export * from 'team\\'s/a'
import "team's/b"
import x = require('team\\'s/c')
`)
})
