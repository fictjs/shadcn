// Registry values are public defaults. Restrict these to single-line
// literals, so that dotenv expansion cannot reference a local secret.
export function registryEnvVars(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Expected envVars to be an object of string defaults.')
  }
  const entries = Object.entries(value)
  for (const [key, item] of entries) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || key === '__proto__') {
      throw new Error('Invalid envVars name.')
    }
    if (typeof item !== 'string' || /[\r\n\0$`]/.test(item) ||
        (item.includes("'") && /["\\]/.test(item))) {
      throw new Error('Expected a literal, single-line envVars default for ' + key + '.')
    }
  }
  return Object.fromEntries(entries)
}
