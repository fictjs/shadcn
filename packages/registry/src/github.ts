import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { RegistryValidationError, RegistryItemNotFoundError } from './errors'
import { isRegistryItemName } from './namespace'
import { inspectRegistrySource, formatRegistryDiagnostics } from './source'
import type { Registry } from './schema'

export interface GitHubRegistry {
  owner: string
  repo: string
  ref?: string
}

const ownerPattern = /^(?!.*--)[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i
const repositoryPattern = /^(?!\.{1,2}$)[a-z0-9._-]+$/i
const shaPattern = /^[0-9a-f]{40}$/i

export function parseGitHubRegistry(input: string): GitHubRegistry | undefined {
  const [name, ref] = input.split(/#(.*)/s)
  const [owner, repo, extra] = name.split('/')
  if (extra !== undefined || !ownerPattern.test(owner) || !repo || !repositoryPattern.test(repo)) return
  if (ref !== undefined && (!ref || /^-|[\s\p{Cc}~^:?*[\]#\\]|\.\.|@\{|\/\.|^\.|\/\/|\/$/u.test(ref))) {
    throw new RegistryValidationError('Invalid GitHub ref. Provide a branch, tag or full commit SHA.')
  }
  return { owner, repo, ...(ref && { ref }) }
}

export function parseGitHubItem(input: string) {
  if (input.includes('://') || input.startsWith('@') || /\.json$/i.test(input)) return
  const [name, ref] = input.split(/#(.*)/s)
  const [owner, repo, ...parts] = name.split('/')
  const item = parts.join('/')
  if (!isRegistryItemName(item)) return
  const registry = owner + '/' + repo + (ref === undefined ? '' : '#' + ref)
  const source = parseGitHubRegistry(registry)
  if (source) return { source, registry, item }
}

export function gitHubItemAddress(source: GitHubRegistry, item: string) {
  if (!isRegistryItemName(item)) throw new RegistryValidationError('Invalid GitHub item name.')
  return source.owner + '/' + source.repo + '/' + item + (source.ref ? '#' + source.ref : '')
}

const maxBytes = 5 * 1024 * 1024
const timeout = 15000
type Mode = 'anonymous' | 'token' | 'gh'
class RequestError extends Error {
  constructor(readonly status?: number) {
    super('Cannot read GitHub registry' + (status ? ' (HTTP ' + status + ')' : '') + '.')
  }
}

async function request(url: URL, accept: string, mode: Mode): Promise<string> {
  if (mode === 'gh') {
    try {
      const { stdout } = await promisify(execFile)('gh', [
        'api', '--hostname', 'github.com', '--method', 'GET', '-H', 'Accept: ' + accept,
        url.pathname + url.search,
      ], { timeout, maxBuffer: maxBytes, env: { ...process.env, GH_PROMPT_DISABLED: '1' } })
      return stdout
    } catch {
      throw new RequestError()
    }
  }
  const headers: Record<string, string> = { accept, 'user-agent': 'fictcn' }
  if (mode === 'token') headers.authorization = 'Bearer ' + (process.env.GH_TOKEN || process.env.GITHUB_TOKEN)
  const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(timeout) })
    .catch(() => { throw new RequestError() })
  if (!response.ok || !response.body) {
    await response.body?.cancel()
    throw new RequestError(response.status)
  }
  const stream = response.body.getReader()
  let length = 0
  const chunks: Uint8Array[] = []
  while (true) {
    const { value, done } = await stream.read().catch(() => { throw new RequestError() })
    if (done) break
    length += value.byteLength
    if (length > maxBytes) {
      await stream.cancel()
      throw new RegistryValidationError('GitHub registry source exceeds the 5 MiB file limit.')
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

// Resolve a mutable ref once, before reading the root or its includes. Never
// send credentials to raw.githubusercontent.com, a redirect or a sibling repo.
function githubReader(source: GitHubRegistry) {
  const { owner, repo, ref = 'HEAD' } = source
  const api = 'https://api.github.com/repos/' + owner + '/' + repo
  const raw = 'https://raw.githubusercontent.com/' + owner + '/' + repo
  const files = new Map<string, Promise<string>>()
  let mode: Mode = 'anonymous'
  let sha = shaPattern.test(ref) ? ref : ''

  async function fetchFile(path: string) {
    if (!sha) {
      const url = new URL(api + '/commits/' + encodeURIComponent(ref))
      const text = await request(url, 'application/vnd.github+json', mode)
      const commit = JSON.parse(text).sha
      if (typeof commit !== 'string' || !shaPattern.test(commit)) throw new RegistryValidationError('Invalid GitHub commit.')
      sha = commit
    }
    const encodedPath = path.split('/').map(encodeURIComponent).join('/')
    if (mode === 'anonymous') return request(new URL(raw + '/' + sha + '/' + encodedPath), 'text/plain', mode)
    return request(new URL(api + '/contents/' + encodedPath + '?ref=' + sha), 'application/vnd.github.raw+json', mode)
  }

  async function read(path: string): Promise<string> {
    try {
      return await fetchFile(path)
    } catch (error) {
      // A successful anonymous registry.json locks its whole tree to anonymous
      // reads. An unavailable include must never upgrade the access level.
      if (path !== 'registry.json' || !(error instanceof RequestError) || ![401, 403, 404].includes(error.status ?? 0)) throw error
      mode = process.env.GH_TOKEN || process.env.GITHUB_TOKEN ? 'token' : 'gh'
      try {
        return await fetchFile(path)
      } catch {
        throw new RegistryValidationError('Cannot read the GitHub registry. Check the ref and access via GH_TOKEN or gh auth login.')
      }
    }
  }
  return (file: string) => {
    if (!files.has(file)) files.set(file, read(file))
    return files.get(file)!
  }
}

/** A session owns exactly one repository revision. No response or credential crosses invocations. */
export function githubRegistrySession(input: string) {
  const source = parseGitHubRegistry(input)
  if (!source) throw new RegistryValidationError('Expected owner/repository[#ref].')
  const reader = githubReader(source)
  async function registry(files: false | ReadonlySet<string>): Promise<Registry> {
    const { registry, report } = await inspectRegistrySource(reader, files)
    if (!report.valid) throw new RegistryValidationError(formatRegistryDiagnostics(report))
    return registry
  }
  let catalog: Promise<Registry> | undefined
  const load = () => catalog ??= registry(false)
  return {
    source,
    async catalog() {
      const data = structuredClone(await load())
      for (const item of data.items) for (const file of item.files ?? []) delete file.content
      return data
    },
    async items(names: Iterable<string>) {
      const index = new Map((await load()).items.map(item => [item.name, item]))
      const selected = new Set(names)
      for (const name of selected) {
        const item = index.get(name)
        if (!item) throw new RegistryItemNotFoundError(name)
        for (const child of item.registryDependencies ?? []) if (index.has(child)) selected.add(child)
      }
      return (await registry(selected)).items.filter(item => selected.has(item.name))
    },
    async validate() {
      return (await inspectRegistrySource(reader, true)).report
    },
  }
}
