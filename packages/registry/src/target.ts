const ALLOWED_TEMPLATE_PATH_TOKENS = new Set(['componentsDir', 'componentRoot', 'blocksDir', 'examplesDir', 'themesDir', 'libDir'])

const targetDirectories: Record<string, string> = {
  '@components': '{{componentRoot}}',
  '@ui': '{{componentsDir}}',
  '@hooks': '{{libDir}}/hooks',
  '@lib': '{{libDir}}',
}

export function registryFileTarget(target: unknown): string {
  if (typeof target !== 'string' || !target.trim() || Array.from(target).some(char => char.charCodeAt(0) < 32) ||
      /^[a-z][a-z0-9+.-]*:/i.test(target.trim())) {
    throw new Error('Invalid registry file target.')
  }
  const normalized = target.trim().replaceAll('\\', '/')
  const [alias, ...rest] = normalized.split('/')
  if (alias === '~') {
    if (!rest[0] || /^[a-z][a-z0-9+.-]*:/i.test(rest[0])) throw new Error('Invalid project-root registry target.')
    return sanitizeRemoteTemplatePath(rest.join('/'))
  }
  if (!alias.startsWith('@')) return sanitizeRemoteTemplatePath(normalized)
  if (!Object.hasOwn(targetDirectories, alias) || !rest.join('/')) throw new Error(`Invalid registry target alias: ${alias}`)
  return sanitizeRemoteTemplatePath([targetDirectories[alias], ...rest].join('/'))
}

export function sanitizeRemoteTemplatePath(templatePath: string): string {
  const normalized = templatePath.replaceAll('\\', '/').replace(/^\.\/+/, '')
  if (normalized.length === 0) {
    throw new Error('Remote registry file path cannot be empty.')
  }

  const tokenMatches = normalized.matchAll(/\{\{([^{}]+)\}\}/g)
  let renderedPath = normalized
  for (const match of tokenMatches) {
    const token = match[1]
    if (!ALLOWED_TEMPLATE_PATH_TOKENS.has(token)) {
      throw new Error(`Unsupported template token "${token}" in remote file path "${templatePath}".`)
    }
    renderedPath = renderedPath.replace(match[0], `__${token}__`)
  }

  if (renderedPath.includes('{{') || renderedPath.includes('}}')) {
    throw new Error(`Malformed template token in remote file path "${templatePath}".`)
  }
  if (renderedPath.startsWith('/') || /^[A-Za-z]:\//.test(renderedPath)) {
    throw new Error(`Remote file path must be project-relative: "${templatePath}".`)
  }

  const segments = renderedPath.split('/').filter(Boolean)
  if (segments.includes('..')) {
    throw new Error(`Remote file path cannot traverse parent directories: "${templatePath}".`)
  }

  return normalized
}
