import { z } from 'zod'

// The portable item format follows the shadcn registry schema. Preserve
// extension fields so consumers can round-trip metadata they don't interpret.
export const registryItemTypeSchema = z.enum([
  'registry:ui', 'registry:lib', 'registry:hook', 'registry:component', 'registry:block',
  'registry:file', 'registry:page', 'registry:style', 'registry:theme', 'registry:item',
  'registry:example', 'registry:internal', 'registry:base', 'registry:font',
])

const text = z.string().trim().min(1)
const strings = z.array(text)
const variables = z.record(text, z.string())
const requiredTargets = ['registry:file', 'registry:page'] as const
const file = z.looseObject({ path: text, content: z.string().optional() })

export const registryItemFileSchema = z.discriminatedUnion('type', [
  file.extend({ type: z.enum(requiredTargets), target: text }),
  file.extend({ type: registryItemTypeSchema.exclude(requiredTargets), target: text.optional() }),
])

export const registryItemCssVarsSchema = z.object({
  light: variables.optional(), dark: variables.optional(), theme: variables.optional(),
})

export type CssValue = string | (string | Record<string, string>)[] | { [key: string]: CssValue }
const cssValue: z.ZodType<CssValue> = z.lazy(() => z.union([
  z.string(), z.array(z.union([z.string(), variables])), z.record(text, cssValue),
]))

export const registryItemCssSchema = z.record(text, cssValue)
export const registryItemFontSchema = z.looseObject({
  family: text, provider: z.literal('google'), import: text, variable: text,
  weight: strings.optional(), subsets: strings.optional(), selector: text.optional(), dependency: text.optional(),
})
export const registryItemCommonSchema = z.looseObject({
  $schema: text.optional(), name: text, version: text.optional(), title: text.optional(),
  author: text.optional(), description: z.string().optional(), extends: text.optional(),
  dependencies: strings.optional(), devDependencies: strings.optional(), registryDependencies: strings.optional(),
  files: z.array(registryItemFileSchema).optional(),
  cssVars: registryItemCssVarsSchema.optional(), css: registryItemCssSchema.optional(),
  envVars: variables.optional(), tailwind: z.record(text, z.unknown()).optional(),
  meta: z.record(text, z.unknown()).optional(), docs: z.string().optional(), categories: strings.optional(),
})

export const registryItemSchema = z.discriminatedUnion('type', [
  registryItemCommonSchema.extend({ type: z.literal('registry:font'), font: registryItemFontSchema }),
  registryItemCommonSchema.extend({ type: z.literal('registry:base'), config: z.record(text, z.unknown()).optional() }),
  registryItemCommonSchema.extend({ type: registryItemTypeSchema.exclude(['registry:font', 'registry:base']) }),
])
export const registryIndexSchema = z.array(registryItemSchema)
export const registryPaginationSchema = z.object({
  total: z.int().nonnegative(), offset: z.int().nonnegative(), limit: z.int().positive(), hasMore: z.boolean(),
})
const catalog = z.looseObject({
  $schema: text.optional(), name: text.optional(), homepage: text.optional(),
  include: strings.optional(), items: registryIndexSchema.optional(), pagination: registryPaginationSchema.optional(),
})
function entries<T extends { items?: RegistryItem[]; include?: string[] }>(value: T, context: z.RefinementCtx) {
  if (!value.items && !value.include) {
    context.addIssue({ code: 'custom', message: 'A registry requires items or include.', path: ['items'] })
  }
  return { ...value, items: value.items ?? [] }
}
export const registryChunkSchema = catalog.transform(entries)
export const registrySchema = catalog.extend({ name: text, homepage: text }).transform(entries)

export type RegistryItemFile = z.infer<typeof registryItemFileSchema>
export type RegistryItem = z.infer<typeof registryItemSchema>
export type Registry = z.infer<typeof registrySchema>
export { registryConfigItemSchema, registryConfigSchema, type RegistryConfig, type RegistryConfigItem } from './namespace'
