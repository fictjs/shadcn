import { execFileSync } from 'node:child_process'
import { env, stdout } from 'node:process'
import path from 'node:path'
import { planStandaloneRelease } from './lib/npm-release.mjs'

const root = path.resolve(import.meta.dirname, '..')
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
if (env.GITHUB_EVENT_NAME !== 'workflow_dispatch' || env.GITHUB_SHA !== sha || env.GITHUB_REF_TYPE !== 'tag') {
  throw new Error('Dispatch npm-publish.yml on a published CLI release tag')
}

const pending = await planStandaloneRelease(root, sha, async name => {
  const response = await globalThis.fetch('https://registry.npmjs.org/' + name.replace('/', '%2f'), {
    signal: globalThis.AbortSignal.timeout(30_000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('npm lookup failed for ' + name + ': ' + response.status)
  return response.json()
})

stdout.write('Pending npm packages: ' + pending.length + '\n')
for (const { dir, name, version } of pending) {
  stdout.write('Publishing ' + name + '@' + version + '\n')
  // verify:packed already built and exercised these files without prepack.
  execFileSync('npm', ['publish', '--ignore-scripts', '--provenance', '--access', 'public', '--tag', 'latest'],
    { cwd: dir, stdio: 'inherit' })
}
