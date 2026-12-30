import { z } from 'zod'
import { RegistryMissingEnvironmentVariablesError } from './errors'

export function isRegistryItemName(name: string): boolean {
  return /^[\w-]+(?:\.[\w-]+)*(?:\/[\w-]+(?:\.[\w-]+)*)*$/.test(name)
}

export const isRegistryNamespace = (name: string) => /^@[a-zA-Z0-9][\w-]*$/.test(name)
export const isBuiltinNamespace = (name: string) => name === '@shadcn' || name === '@fict'

export function parseRegistryName(value: string) {
  if (!value.startsWith('@')) return
  const index = value.indexOf('/')
  const namespace = value.slice(0, index)
  const name = value.slice(index + 1)
  if (index < 0 || !isRegistryNamespace(namespace) || !isRegistryItemName(name)) {
    throw new Error('Expected a registry reference such as @team/card.')
  }
  return { namespace, name }
}

const variable = /\$\{([a-zA-Z_]\w*)\}/g

function validTemplate(value: string) {
  // Keep credentials and path substitutions out of the authority. A variable
  // in a query value must not change which host receives the request.
  const address = value.split('?')[0]
  const literal = address.split('/').slice(0, 3).join('/')
  if (!value.replace(variable, '').includes('{name}') || !/^(?:https?|file):\/\//.test(value) ||
      /[{}]/.test(literal) || /\$\{/.test(address) || /[#\\\s]/.test(value) ||
      /[{}]/.test(value.replace(variable, '').replaceAll('{name}', '').replaceAll('{style}', ''))) return false
  try {
    const url = new URL(value)
    if (url.username || url.password) return false
    return url.protocol !== 'file:' || (!url.host && address.includes('{name}') && !url.search)
  } catch {
    return false
  }
}

const template = z.string().refine(validTemplate, 'Expected a registry URL template containing {name}.')
const fields = z.record(z.string().min(1), z.string())
export const registryConfigItemSchema = z.union([
  template, z.strictObject({ url: template, headers: fields.optional(), params: fields.optional() }),
])
export const registryConfigSchema = z.record(z.string().refine(isRegistryNamespace), registryConfigItemSchema)
export type RegistryConfig = z.infer<typeof registryConfigSchema>
export type RegistryConfigItem = z.infer<typeof registryConfigItemSchema>

export function resolveRegistryRequest(
  item: RegistryConfigItem, name: string, style: string, env: Record<string, string | undefined> = process.env,
  namespace = '',
): { url: string; headers: Record<string, string> } {
  const input = registryConfigItemSchema.parse(item)
  const { url, params, headers } = typeof input === 'string' ? { url: input } : input
  if (!isRegistryItemName(name) || !/^[\w-]+$/.test(style)) throw new Error('Invalid registry item or style.')
  function interpolate(value: string, encode = false) {
    return value.replace(/\$\{([a-zA-Z_]\w*)\}|\{name\}|\{style\}/g, (match, key: string) => {
      if (!key) return match === '{name}' ? name : style
      if (!Object.hasOwn(env, key) || !env[key]) throw new RegistryMissingEnvironmentVariablesError(namespace, [key])
      return encode ? encodeURIComponent(env[key]) : env[key]
    })
  }
  const location = new URL(interpolate(url, true))
  const result = new Headers()
  for (const [key, value] of Object.entries(params ?? {})) location.searchParams.set(key, interpolate(value))
  for (const [key, value] of Object.entries(headers ?? {})) {
    const resolved = interpolate(value)
    if (/^(?:host|connection|content-length|transfer-encoding|proxy-authorization)$/i.test(key)) {
      throw new Error('Unsupported registry header.')
    }
    try {
      result.set(key, resolved)
    } catch {
      throw new Error('Invalid registry request header.')
    }
  }
  const normalized: Record<string, string> = Object.create(null)
  result.forEach((value, key) => { normalized[key] = value })
  return { url: location.href, headers: normalized }
}
