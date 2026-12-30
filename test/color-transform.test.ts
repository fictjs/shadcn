import { expect, it } from 'vitest'
import { applyColorMapping, transformCssVars } from '../packages/registry/src/transform'

const colors = {
  light: { primary: 'gray-950', border: 'oklch(0.96 0 0)', background: 'white' },
  dark: { primary: 'gray-50', border: 'oklch(1 0 0 / 10%)', background: 'gray-900' },
}

it('maps nested variants, opacity, importance and v4 literal colors without duplicating dark variants', () => {
  expect(applyColorMapping('bg-primary/80 hover:!text-primary dark:ring-offset-background', colors))
    .toBe('bg-gray-950/80 dark:bg-gray-50/80 hover:!text-gray-950 dark:hover:!text-gray-50 dark:ring-offset-gray-900')
  expect(applyColorMapping('sm:[&:hover]:border-border/[50%]!', colors))
    .toBe('sm:[&:hover]:border-[oklch(0.96_0_0)]/[50%]! dark:sm:[&:hover]:border-[oklch(1_0_0_/_10%)]/[50%]!')
  const preserved = 'text-xl text-current hover:bg-[var(--primary)] ring-1 group/name text-constructor'
  expect(applyColorMapping(preserved, colors)).toBe(preserved)
})

it('changes static Fict classes and variants without touching text, imports, dynamic expressions or user data', () => {
  const source = [
    "import 'bg-primary'",
    "const label = 'bg-primary'",
    "const button = cva(['text-primary'], { variants: { tone: { main: 'bg-primary' } } })",
    'const ui = <button title="text-primary" class="bg-background">bg-primary</button>',
    "const item = <li className={cn(active && 'border-primary', `bg-${shade}`)} />",
  ].join('\n')
  const output = transformCssVars(source, colors)
  expect(output).toContain("import 'bg-primary'\nconst label = 'bg-primary'")
  expect(output).toContain("cva(['text-gray-950 dark:text-gray-50']")
  expect(output).toContain("main: 'bg-gray-950 dark:bg-gray-50'")
  expect(output).toContain('title="text-primary" class="bg-white dark:bg-gray-900">bg-primary</button>')
  expect(output).toContain("active && 'border-gray-950 dark:border-gray-50', `bg-${shade}`")
  expect(transformCssVars(output, colors)).toBe(output)
})

it('handles chart display props and separated class fragments without interpreting labels and partial tokens', () => {
  const source = [
    '<ChartLegend items={[{ label: "bg-primary", colorClass: "bg-primary/50" }]} />',
    '<ChartTooltipContent labelClass="text-primary" />',
    '<h1 class={headline + " text-primary"} />',
    '<aside class={"bg-primary " + side} />',
    '<span class={"bg-primary" + opacity} />',
    '<Other items={[{ colorClass: "bg-primary" }]} />',
  ].join('\n')
  const output = transformCssVars('<>' + source + '</>', colors)
  expect(output).toContain('label: "bg-primary", colorClass: "bg-gray-950/50 dark:bg-gray-50/50"')
  expect(output).toContain('labelClass="text-gray-950 dark:text-gray-50"')
  expect(output).toContain('headline + " text-gray-950 dark:text-gray-50"')
  expect(output).toContain('"bg-gray-950 dark:bg-gray-50 " + side')
  expect(output).toContain('"bg-primary" + opacity')
  expect(output).toContain('<Other items={[{ colorClass: "bg-primary" }]} />')
})
