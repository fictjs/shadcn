export const RegistryErrorCode = {
  NETWORK_ERROR: 'NETWORK_ERROR', NOT_FOUND: 'NOT_FOUND', GONE: 'GONE',
  UNAUTHORIZED: 'UNAUTHORIZED', FORBIDDEN: 'FORBIDDEN', FETCH_ERROR: 'FETCH_ERROR',
  NOT_CONFIGURED: 'NOT_CONFIGURED', INVALID_CONFIG: 'INVALID_CONFIG', MISSING_ENV_VARS: 'MISSING_ENV_VARS',
  LOCAL_FILE_ERROR: 'LOCAL_FILE_ERROR', PARSE_ERROR: 'PARSE_ERROR', VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const

export type RegistryErrorCode = typeof RegistryErrorCode[keyof typeof RegistryErrorCode]

export class RegistryError extends Error {
  readonly code: RegistryErrorCode
  readonly statusCode?: number
  readonly timestamp = new Date()
  readonly context?: Record<string, unknown>
  readonly suggestion?: string

  constructor(message: string, options: {
    code?: RegistryErrorCode; statusCode?: number; cause?: unknown; context?: Record<string, unknown>; suggestion?: string
  } = {}) {
    super(message, { cause: options.cause })
    this.name = new.target.name
    this.code = options.code ?? 'UNKNOWN_ERROR'
    this.statusCode = options.statusCode
    this.context = options.context
    this.suggestion = options.suggestion
  }

  // Underlying transports and parsers may contain server responses and credentials.
  toJSON() {
    const { name, message, code, statusCode, timestamp, context, suggestion } = this
    return { name, message, code, statusCode, timestamp, context, suggestion }
  }
}

export class RegistryLocalFileError extends RegistryError {
  constructor(readonly filePath: string, cause?: unknown) {
    super('Cannot read registry source ' + filePath, { code: 'LOCAL_FILE_ERROR', cause })
  }
}

export class RegistryParseError extends RegistryError {
  constructor(readonly item: string, readonly parseError?: unknown) {
    super('Invalid registry JSON in ' + item, { code: 'PARSE_ERROR', cause: parseError })
  }
}

export class RegistryValidationError extends RegistryError {
  constructor(message: string, cause?: unknown) {
    super(message, { code: 'VALIDATION_ERROR', cause })
  }
}

export class RegistryItemNotFoundError extends RegistryError {
  constructor(readonly itemName: string) {
    super('Unknown registry entry: ' + itemName, { code: 'NOT_FOUND', statusCode: 404 })
  }
}

export class RegistryNotConfiguredError extends RegistryError {
  constructor(readonly registryName: string | null) {
    super('Unconfigured registry ' + (registryName ?? '') + '. Use fictcn registry add @namespace=url.', { code: 'NOT_CONFIGURED' })
  }
}

export class RegistryInvalidNamespaceError extends RegistryError {
  constructor(readonly namespace: string) {
    super('Expected a registry namespace such as @fict, or a catalog URL.', { code: 'INVALID_CONFIG' })
  }
}

export class RegistryMissingEnvironmentVariablesError extends RegistryError {
  constructor(readonly registryName: string, readonly missingVars: string[]) {
    super('Missing registry environment variable ' + missingVars.join(', ') + '.', { code: 'MISSING_ENV_VARS' })
  }
}

export class RegistriesIndexParseError extends RegistryParseError {
  constructor(parseError: unknown) {
    super('registries.json', parseError)
  }
}

function publicAddress(address: string): string {
  if (/^@[\w-]+(?:\/[\w./-]+)?$/.test(address)) return address
  try {
    const url = new URL(address)
    return url.protocol === 'file:' ? 'file:' : url.origin
  } catch {
    return 'registry'
  }
}

export class RegistryFetchError extends RegistryError {
  readonly url: string
  constructor(address: string, statusCode?: number, cause?: unknown) {
    const url = publicAddress(address)
    const code = statusCode === 401 ? 'UNAUTHORIZED' : statusCode === 403 ? 'FORBIDDEN'
      : statusCode === 404 ? 'NOT_FOUND' : statusCode === 410 ? 'GONE' : 'FETCH_ERROR'
    super('Failed to fetch registry from ' + url + (statusCode ? ': HTTP ' + statusCode : ''), { code, statusCode, cause })
    this.url = url
  }
}
export class RegistryNotFoundError extends RegistryFetchError {
  constructor(address: string, cause?: unknown) { super(address, 404, cause) }
}
export class RegistryUnauthorizedError extends RegistryFetchError {
  constructor(address: string, cause?: unknown) { super(address, 401, cause) }
}
export class RegistryForbiddenError extends RegistryFetchError {
  constructor(address: string, cause?: unknown) { super(address, 403, cause) }
}
export class RegistryGoneError extends RegistryFetchError {
  constructor(address: string, cause?: unknown) { super(address, 410, cause) }
}
