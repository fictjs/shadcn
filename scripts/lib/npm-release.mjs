import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import semver from 'semver'

const read = dir => JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8'))

export function standalonePackages(root) {
  const repository = read(root).repository.url
  return readdirSync(path.join(root, 'packages'), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(({ name: folder }) => {
      const dir = path.join(root, 'packages', folder)
      const pkg = read(dir)
      if (pkg.private) return
      if (pkg.name !== '@fictjs/shadcn-' + folder || pkg.publishConfig?.access !== 'public' ||
          pkg.repository?.directory !== 'packages/' + folder || pkg.repository.url !== repository ||
          !semver.valid(pkg.version) || semver.prerelease(pkg.version)) {
        throw new Error('Unexpected stable package metadata in ' + dir)
      }
      return { name: pkg.name, version: pkg.version, dir }
    })
    .filter(Boolean)
}

export async function planStandaloneRelease(root, sha, lookup) {
  const cli = read(root)
  const published = await lookup(cli.name)
  if (published?.versions?.[cli.version]?.gitHead !== sha) {
    throw new Error('Run from the exact tag already published as ' + cli.name + '@' + cli.version)
  }

  // Check every name before the first write. A new scoped name needs its own
  // npm trusted publisher even when the CLI is already configured.
  const packages = standalonePackages(root)
  const records = await Promise.all(packages.map(pkg => lookup(pkg.name)))
  const missing = packages.filter((_, index) => !records[index])
  if (missing.length) throw new Error('Register npm names and configure trusted publishing first: ' +
    missing.map(pkg => pkg.name).join(', '))

  return packages.filter(({ name, version }, index) => {
    const record = records[index]
    const latest = record['dist-tags']?.latest
    if (record.name !== name || !record.versions || !semver.valid(latest) ||
        !record.versions[latest] || semver.gt(latest, version)) {
      throw new Error('Invalid npm metadata or newer latest version for ' + name)
    }
    if (!record.versions[version]) return true
    if (version !== latest || record.versions[version].repository?.url !== cli.repository.url) {
      throw new Error('Unexpected published version or repository for ' + name + '@' + version)
    }
    return false
  })
}
