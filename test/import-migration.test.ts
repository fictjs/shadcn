import { expect, it } from 'vitest'
import * as radix from '@fictjs/radix-ui'
import { radixModules, transformRegistryImports } from '../packages/registry/src/transform'

it('maps only the installed Radix namespaces including experimental controls', () => {
  expect([...radixModules.values()].sort()).toEqual(Object.keys(radix).filter(name => name !== 'default').sort())
  const code = [
    "import * as DialogPrimitive from '@fictjs/dialog'",
    "import type * as OTP from '@fictjs/one-time-password-field'",
    "import { Slot } from '@fictjs/slot'",
    "import * as SSR from '@fictjs/ssr'",
    'const dialog = <DialogPrimitive.Root />',
  ].join('\n')
  const result = transformRegistryImports(code, 'radix')
  expect(result.changes).toBe(2)
  expect(result.content).toContain("import { Dialog as DialogPrimitive } from '@fictjs/radix-ui'")
  expect(result.content).toContain("import type { unstable_OneTimePasswordField as OTP } from '@fictjs/radix-ui'")
  expect(result.content).toContain("import * as SSR from '@fictjs/ssr'")
  expect(result.content).toContain("import { Slot } from '@fictjs/slot'")
  expect(result.unsupported).toMatchObject([{ module: '@fictjs/slot', line: 3 }])
  expect(transformRegistryImports(result.content, 'radix').changes).toBe(0)
})

it('splits configuration imports from runtime imports and preserves shorthand, type aliases and re-exports', () => {
  const code = [
    'import cx, { type ClassValue as V } from "clsx";',
    'import { twMerge, getDefaultConfig as config, createTailwindMerge } from "tailwind-merge";',
    'export type { ConfigExtension } from "tailwind-merge";',
    'export { clsx as lite } from "clsx/lite";',
    'export { cn } from "cnfast";',
    '// import cx from "clsx";',
    'const tag = <T>(arg: T) => arg',
    'export const pick = (...args: V[]) => twMerge(cx(args));',
  ].join('\r\n')
  const result = transformRegistryImports(code, 'cn', 'helper.ts')
  expect(result.changes).toBe(5)
  expect(result.unsupported).toEqual([])
  expect(result.content).toBe([
    'import { clsx as cx, type ClassValue as V } from "cn";',
    'import { twMerge } from "cn";',
    'import { defaultConfig as config, createTwMerge as createTailwindMerge } from "cn/config";',
    'export type { ConfigExtension } from "cn/config";',
    'export { clsx as lite } from "cn/lite";',
    'export { cn } from "cn";',
    ...code.split('\r\n').slice(5),
  ].join('\r\n'))
  expect(transformRegistryImports(result.content, 'cn', 'helper.ts').changes).toBe(0)
})

it('keeps unsupported imports whole and reports their original source lines', () => {
  const code = [
    "import { twJoin, experimental } from 'tailwind-merge'",
    "import { /* needed */ clsx } from 'clsx'",
    "import * as tools from 'tailwind-merge'",
    "export * from 'clsx'",
    "const example = \"import cx from 'clsx'\"",
  ].join('\n')
  const result = transformRegistryImports(code, 'cn')
  expect(result.changes).toBe(0)
  expect(result.content).toBe(code)
  expect(result.unsupported.map(issue => issue.line)).toEqual([1, 2, 3, 4])
})
