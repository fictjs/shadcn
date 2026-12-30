import { z } from 'zod'
import { isRegistryNamespace, registryConfigSchema } from './namespace'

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
const menuColor = z.enum(['default', 'inverted', 'default-translucent', 'inverted-translucent'])
const menuAccent = z.enum(['subtle', 'bold'])
const tailwind = z.object({
  config: z.string().optional(), css: text, baseColor: text, cssVariables: z.boolean(), prefix: z.string().optional(),
})
const aliases = z.object({
  components: text, utils: text, ui: text.optional(), lib: text.optional(), hooks: text.optional(),
})

// Interchange schemas for registries that describe a components.json workspace.
// Project installation always validates its own fictcn.json separately.
export const rawConfigSchema = z.strictObject({
  $schema: text.optional(), style: text, rsc: z.coerce.boolean().default(false), tsx: z.coerce.boolean().default(true),
  tailwind: tailwind.extend({ cssVariables: z.boolean().default(true) }),
  iconLibrary: text.optional(), rtl: z.coerce.boolean().optional(),
  menuColor: menuColor.optional(), menuAccent: menuAccent.optional(), aliases, registries: registryConfigSchema.optional(),
})
export const registryBaseConfigSchema = rawConfigSchema.extend({
  rsc: z.coerce.boolean(), tsx: z.coerce.boolean(), tailwind: tailwind.partial(), aliases: aliases.partial(),
}).partial()
export const configSchema = rawConfigSchema.extend({
  resolvedPaths: z.object({
    cwd: text, tailwindConfig: z.string(), tailwindCss: text, utils: text, components: text, lib: text, hooks: text, ui: text,
  }),
})
export type Config = z.infer<typeof configSchema>
export const workspaceConfigSchema = z.record(text, configSchema)

const requiredTargets = ['registry:file', 'registry:page'] as const
const file = z.looseObject({ path: text, content: z.string().optional() })

export const registryItemFileSchema = z.discriminatedUnion('type', [
  file.extend({ type: z.enum(requiredTargets), target: text }),
  file.extend({ type: registryItemTypeSchema.exclude(requiredTargets), target: text.optional() }),
])

export const registryItemTailwindSchema = z.looseObject({
  config: z.looseObject({
    content: strings.optional(), theme: z.record(text, z.unknown()).optional(), plugins: strings.optional(),
  }).optional(),
})
export const registryItemEnvVarsSchema = variables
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
  envVars: registryItemEnvVarsSchema.optional(), tailwind: registryItemTailwindSchema.optional(),
  meta: z.record(text, z.unknown()).optional(), docs: z.string().optional(), categories: strings.optional(),
})

const registryFontItemSchema = registryItemCommonSchema.extend({ type: z.literal('registry:font'), font: registryItemFontSchema })
export const registryItemSchema = z.discriminatedUnion('type', [
  registryFontItemSchema,
  registryItemCommonSchema.extend({ type: z.literal('registry:base'), config: registryBaseConfigSchema.loose().optional() }),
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
export type RegistryFontItem = Extract<RegistryItem, { type: 'registry:font' }>
export type RegistryBaseItem = Extract<RegistryItem, { type: 'registry:base' }>
export type Registry = z.infer<typeof registrySchema>
export { registryConfigItemSchema, registryConfigSchema, type RegistryConfig, type RegistryConfigItem } from './namespace'

export const registryResolvedItemsTreeSchema = registryItemCommonSchema.pick({
  dependencies: true, devDependencies: true, files: true, tailwind: true, cssVars: true, css: true, envVars: true, docs: true,
}).extend({ fonts: z.array(registryFontItemSchema).optional() })

export const searchResultItemSchema = z.object({
  name: text, title: text.optional(), type: text.optional(), description: z.string().optional(),
  registry: text, addCommandArgument: text,
})
export const searchResultErrorSchema = z.object({ registry: text, message: text })
export const searchResultsSchema = z.object({
  pagination: registryPaginationSchema, items: z.array(searchResultItemSchema), errors: z.array(searchResultErrorSchema).optional(),
})
export const registriesIndexSchema = z.record(text.refine(isRegistryNamespace), text)
export const registriesSchema = z.array(z.object({
  name: text, homepage: text.optional(), url: text, description: z.string().optional(),
}))

export const stylesSchema = z.array(z.object({ name: text, label: text }))
export const iconsSchema = z.record(text, variables)
export const registryBaseColorSchema = z.object({
  inlineColors: z.object({ light: variables, dark: variables }),
  cssVars: registryItemCssVarsSchema, cssVarsV4: registryItemCssVarsSchema.optional(),
  inlineColorsTemplate: z.string(), cssVarsTemplate: z.string(),
})
export const presetSchema = z.object({
  name: text, title: text, description: z.string(), base: text, style: text, baseColor: text, theme: text,
  iconLibrary: text, font: text, rtl: z.coerce.boolean().default(false), menuAccent, menuColor, radius: text,
  chartColor: text.optional(), fontHeading: text.optional(),
})
export type Preset = z.infer<typeof presetSchema>
export const configJsonSchema = z.object({ presets: z.array(presetSchema) })
export type ConfigJson = z.infer<typeof configJsonSchema>
