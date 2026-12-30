import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const clientRoot = path.join(appRoot, 'dist', 'client')
const serverEntry = path.join(appRoot, 'dist', 'server', 'entry-server.js')
const clientEntry = path.join(clientRoot, 'index.html')
const manifestPath = path.join(clientRoot, 'fict.manifest.json')
const siteBasePath = normalizeBasePath(process.env.SITE_BASE_PATH)

const previewEntry = path.join(clientRoot, 'preview/index.html')
for (const outputPath of [clientEntry, serverEntry, manifestPath, previewEntry]) {
  assert.ok(existsSync(outputPath), `Missing build output: ${path.relative(appRoot, outputPath)}`)
  assert.ok(
    statSync(outputPath).size > 0,
    `Empty build output: ${path.relative(appRoot, outputPath)}`,
  )
}

const template = readFileSync(clientEntry, 'utf8')
for (const asset of ['favicon.ico', 'favicon-32x32.png', 'apple-touch-icon.png', 'site.webmanifest']) {
  assert.ok(template.includes(`href="${siteBasePath}/${asset}"`), 'Incorrect site base path for ' + asset)
  assert.ok(existsSync(path.join(clientRoot, asset)), 'Missing ' + asset)
}
const siteManifest = JSON.parse(readFileSync(path.join(clientRoot, 'site.webmanifest'), 'utf8'))
for (const { src } of siteManifest.icons) {
  assert.match(src, /^\.\/[\w-]+\.png$/)
  assert.ok(existsSync(path.join(clientRoot, src)), 'Missing manifest icon ' + src)
}

const previewHtml = readFileSync(previewEntry, 'utf8')
assert.ok(previewHtml.includes(`src="${siteBasePath}/preview/assets/`), 'Live examples must use the configured site base path')

const typesetPreview = readFileSync(path.join(clientRoot, 'preview/typeset.html'), 'utf8')
assert.ok(typesetPreview.includes(`src="${siteBasePath}/preview/assets/`), 'Typeset preview must use the configured site base path')
assert.equal(readFileSync(path.join(clientRoot, 'typeset.css'), 'utf8'),
  readFileSync(path.resolve(appRoot, '../../packages/typeset/typeset.css'), 'utf8'),
  'The downloadable stylesheet must match the installed version')

const markdown = name => readFileSync(path.join(clientRoot, name), 'utf8')
const catalog = JSON.parse(readFileSync(path.join(appRoot, 'content/docs/components/fict/preview-catalog.json'), 'utf8'))
const reference = markdown('llms-full.txt')
const index = markdown('llms.txt')
assert.match(index, /^# Fict shadcn\n/)
assert.doesNotMatch(index, /ui\.shadcn\.com/)
assert.doesNotMatch(reference, /^:::(?:component|tab|step)/m)
for (const [family, examples] of Object.entries(catalog)) {
  const file = 'docs/components/fict/' + family + '.md'
  const guide = markdown(file)
  const authored = readFileSync(path.join(appRoot, 'content', file + 'x'), 'utf8')
  const usage = authored.match(/## Usage\n\n```tsx\n([\s\S]*?)\n```/)?.[1]
  // The serializer lengthens the fence if the sample contains Markdown.
  const published = guide.match(/^## Usage\n\n(`{3,})tsx\n([\s\S]*?)\n\1$/m)?.[2]
  assert.ok(usage, 'Missing Usage in ' + file)
  assert.equal(published, usage, 'The published Usage snippet must match the source in ' + file)
  assert.ok(index.includes('/' + file + ')') && reference.includes(guide), 'Missing Markdown guide for ' + family)
  const component = 'r/fict/' + family + '.json'
  const sources = existsSync(path.join(clientRoot, component)) ? [family, ...examples] : examples
  for (const name of sources) {
    const item = JSON.parse(markdown('r/fict/' + name + '.json'))
    for (const source of item.files) {
      assert.ok(guide.includes(source.content.trimEnd()), 'Missing ' + source.path + ' from ' + file)
    }
  }
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const manifestEntries = Object.entries(manifest)

assert.ok(
  manifestEntries.some(([key]) => key.startsWith('fict:module:')),
  'Build manifest does not contain a Fict module',
)
assert.ok(
  manifestEntries.some(([key]) => key.startsWith('virtual:fict-handler:')),
  'Build manifest does not contain resumable handlers',
)

for (const [key, assetPath] of manifestEntries) {
  assert.equal(typeof assetPath, 'string', `Manifest entry ${key} must point to a string path`)
  assert.ok(
    assetPath.startsWith(`${siteBasePath}/`),
    `Manifest entry ${key} must use the configured site base path`,
  )

  const relativeAssetPath = assetPath.slice(siteBasePath.length)
  const outputPath = path.resolve(clientRoot, `.${relativeAssetPath}`)
  assert.ok(isWithin(clientRoot, outputPath), `Manifest entry ${key} escapes dist/client`)
  assert.ok(existsSync(outputPath), `Manifest entry ${key} points to missing output ${assetPath}`)
  assert.ok(
    statSync(outputPath).size > 0,
    `Manifest entry ${key} points to empty output ${assetPath}`,
  )
}

const clientJavaScript = readdirSync(path.join(clientRoot, 'assets'))
  .filter(fileName => fileName.endsWith('.js'))
  .map(fileName => readFileSync(path.join(clientRoot, 'assets', fileName), 'utf8'))
  .join('\n')
assert.ok(
  !clientJavaScript.includes('createHighlighter'),
  'Shiki highlighter runtime must stay out of client assets',
)

const serverJavaScript = readFileSync(serverEntry, 'utf8')
assert.ok(
  serverJavaScript.includes('createHighlighter'),
  'Server build does not contain the Shiki highlighter',
)

console.log(`Verified ${manifestEntries.length} generated Fict manifest entries`)

function isWithin(parentDirectory, candidatePath) {
  const relativePath = path.relative(parentDirectory, candidatePath)
  return (
    relativePath === '' ||
    (!relativePath.startsWith(`..${path.sep}`) &&
      relativePath !== '..' &&
      !path.isAbsolute(relativePath))
  )
}

function normalizeBasePath(value) {
  if (!value || value === '/') {
    return ''
  }

  return `/${value.replace(/^\/+|\/+$/g, '')}`
}
