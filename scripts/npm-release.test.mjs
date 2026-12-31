import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { planStandaloneRelease, standalonePackages } from './lib/npm-release.mjs'

const root = path.resolve(import.meta.dirname, '..')
const cli = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const packages = standalonePackages(root)
const sha = 'published-commit'

function registry() {
  const records = new Map([[cli.name, { versions: { [cli.version]: { gitHead: sha } } }]])
  for (const { name } of packages) {
    records.set(name, { name, 'dist-tags': { latest: '0.0.0-stage' }, versions: { '0.0.0-stage': {} } })
  }
  return records
}

const plan = records => planStandaloneRelease(root, sha, name => records.get(name))

test('include the public standalone packages and resume after a partial release', async () => {
  const records = registry()
  assert.deepEqual(packages.map(pkg => pkg.name).sort(),
    Object.keys(cli.devDependencies).filter(key => key.startsWith('@fictjs/shadcn-')).sort())
  assert.deepEqual(await plan(records), packages)
  for (const { name, version } of packages.slice(0, 2)) {
    records.set(name, { name, 'dist-tags': { latest: version }, versions: { [version]: { repository: cli.repository } } })
  }
  assert.deepEqual(await plan(records), packages.slice(2))
})

test('reject a different CLI revision and unregistered package names', async () => {
  const records = registry()
  records.get(cli.name).versions[cli.version].gitHead = 'other-commit'
  await assert.rejects(plan(records), /exact tag/)
  const missing = registry()
  missing.delete(packages.at(-1).name)
  await assert.rejects(plan(missing), /Register npm names/)
})

test('reject lookup errors, malformed metadata, and a downgrade of latest', async () => {
  const records = registry()
  const { name } = packages[0]
  await assert.rejects(planStandaloneRelease(root, sha, key => {
    if (key === name) throw new Error('registry unavailable')
    return records.get(key)
  }), /registry unavailable/)
  records.set(name, {})
  await assert.rejects(plan(records), /Invalid npm metadata/)
  records.set(name, { name, versions: { '999.0.0': {} }, 'dist-tags': { latest: '999.0.0' } })
  await assert.rejects(plan(records), /newer latest/)
})
