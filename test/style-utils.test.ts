import { parse } from '@babel/parser'
import { expect, it } from 'vitest'
import { createStyleMap, transformDirection, transformStyle, transformFont, transformMenu } from '../src/utils'

it('collects multiple apply rules, nested subjects, repeated selectors and variants', () => {
  expect(createStyleMap(`
    .wrapper { .cn-button, .cn-trigger { @apply flex; @apply p-2 hover:text-red-600; } }
    .cn-button { &.cn-primary { @apply bg-primary; } }
    .cn-button:has(> [data-slot=icon]) { @apply gap-2; }
    .skip { @apply invisible } .cn-missing { background: red; }
  `)).toEqual({
    'cn-button': 'gap-2 flex p-2 hover:text-red-600',
    'cn-trigger': 'flex p-2 hover:text-red-600',
    'cn-primary': 'bg-primary',
  })
})

it('uses local overrides in JSX, CVA and mergeProps without touching content', () => {
  const source = [
    '// cn-button',
    'const name = "cn-button"',
    'const button = cva("cn-button gap-4", {variants:{size:{sm:"cn-small"}}})',
    'mergeProps({ className: "cn-button", title: "cn-button" })',
    '<button class={cn("cn-button cn-accent cn-font-heading", active && "cn-active", props.class)}>cn-button</button>',
    '<Icon className={`cn-small`} />',
    '<Icon className={`cn-${size}`} />',
    '<Icon className="cn-disabled p-6" />',
  ].join(';\n')
  const styleMap = {
    'cn-button': 'gap-2 text-sm', 'cn-small': 'p-2', 'cn-active': 'opacity-95',
    'cn-accent': 'text-red-500', 'cn-font-heading': 'bogus',
  }
  const output = transformStyle(source, { styleMap })
  expect(output).toContain('// cn-button;')
  expect(output).toContain('const name = "cn-button"')
  expect(output).toContain('cva("text-sm gap-4", {variants:{size:{sm:"p-2"}}})')
  expect(output).toContain('className: "gap-2 text-sm", title: "cn-button"')
  expect(output).toContain('cn("gap-2 text-sm text-red-500 cn-font-heading", active && "opacity-95", props.class)}>cn-button')
  expect(output).toContain('className={`p-2`}')
  expect(output).toContain('className={`cn-${size}`}')
  expect(output).toContain('className="p-6"')
  expect(transformStyle(output, { styleMap })).toBe(output)
})

it('escapes generated literal delimiters and keeps Tailwind selectors readable', () => {
  const source = '<><p class="cn-css" /><p class={\'cn-css\'} /><p class={`cn-css`} /></>'
  const arbitrary = '[&>span]:ml-4 content-[\\\'x\\\'] data-[x="y"]:bg-black [--x:${expression}]'
  const output = transformStyle(source, { styleMap: { 'cn-css': arbitrary } })
  expect(output).toContain('class="[&>span]:ml-4')
  expect(output).toContain('&quot;y&quot;')
  expect(output).toContain('\\${expression}')
  const parsed = parse(output, { plugins: ['jsx'] })
  expect(parsed.errors).toHaveLength(0)
  expect(transformDirection(output)).toContain('[&>span]:ms-4')
})

it('applies supported font markers while retaining the component label', () => {
  const source = '<h1 class="cn-font-heading text-lg">cn-font-heading</h1>'
  expect(transformFont(source)).toBe('<h1 class="text-lg">cn-font-heading</h1>')
  expect(transformFont(source, { supportedFontMarkers: ['cn-font-heading'] }))
    .toBe('<h1 class="font-heading text-lg">cn-font-heading</h1>')
})

it.each(['default', 'default-translucent', 'inverted', 'inverted-translucent'] as const)(
  'composes the %s menu with local overrides', menuColor => {
    const source = '<Menu class={cn("cn-menu-target cn-menu-translucent bg-black", props.class)} />'
    const result = transformMenu(source, { menuColor })
    expect(result.includes('dark')).toBe(menuColor.startsWith('inverted'))
    expect(result.includes('before:backdrop-blur-2xl')).toBe(menuColor.endsWith('translucent'))
    expect(result).not.toContain('cn-menu')
    expect(result).toContain('bg-black')
    expect(result).not.toContain('bg-popover')
    expect(transformMenu(result, { menuColor })).toEqual(result)
  },
)
