import fs from 'node:fs'
import { missingUsageDependencies } from '../../../scripts/lib/fict-example-source.mjs'
import path from 'node:path'
import { stdout } from 'node:process'
import { fileURLToPath } from 'node:url'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const componentsRoot = path.join(appRoot, 'content/docs/components')
const legacyDocsRoot = path.join(componentsRoot, 'radix')
const outputRoot = path.join(componentsRoot, 'fict')
const previewCatalogPath = path.join(outputRoot, 'preview-catalog.json')
const registryRoot = path.join(appRoot, 'public/r/fict')
const registryIndex = JSON.parse(fs.readFileSync(path.join(registryRoot, 'index.json'), 'utf8'))

fs.mkdirSync(outputRoot, { recursive: true })

let previewCatalog = {}
if (fs.existsSync(previewCatalogPath)) {
  previewCatalog = JSON.parse(fs.readFileSync(previewCatalogPath, 'utf8'))
} else if (fs.existsSync(legacyDocsRoot)) {
  for (const fileName of fs.readdirSync(legacyDocsRoot).filter(name => name.endsWith('.mdx'))) {
    const name = fileName.slice(0, -4)
    const source = fs.readFileSync(path.join(legacyDocsRoot, fileName), 'utf8')
    previewCatalog[name] = Array.from(source.matchAll(/<ComponentPreview[\s\S]*?name="([^"]+)"[\s\S]*?\/>/g), match => match[1])
  }
}

fs.writeFileSync(previewCatalogPath, `${JSON.stringify(previewCatalog, null, 2)}\n`, 'utf8')

const components = registryIndex
  .filter(entry => entry.type === 'ui-component')
  .map(entry => {
    const payload = JSON.parse(fs.readFileSync(path.join(registryRoot, `${entry.name}.json`), 'utf8'))
    return { ...entry, payload }
  })
  .sort((left, right) => left.name.localeCompare(right.name))

const entries = new Map(components.map(({ name, payload }) => [name, payload]))

// Some guides (such as Typography) have examples but no installable component.
// Only update the pages owned by the component registry.
for (const entry of components) {
  const title = humanize(entry.name)
  const targetPath = path.join(outputRoot, `${entry.name}.mdx`)
  // Keep hand-written usage modules and API notes when refreshing generated installation and preview sections.
  const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : ''
  const usage = existing.match(/## Usage\n\n```tsx\n([\s\S]*?)\n```/)?.[1]
    ?? `import * as ${toIdentifier(title)} from "@/components/ui/${entry.name}"`
  const reference = existing.match(/^## API Reference\n[\s\S]*/m)?.[0].trimEnd()
  const previews = Array.from(new Set(
    previewCatalog[entry.name]?.length
      ? previewCatalog[entry.name]
      : [`${entry.name}-demo`],
  ))
  const dependencies = entry.payload.dependencies ?? []
  const dependencyStep = dependencies.length
    ? `\n<Step>Install the runtime dependencies.</Step>\n\n\`\`\`bash\nnpm install ${dependencies.join(' ')}\n\`\`\`\n`
    : ''
  const links = (entry.payload.registryDependencies ?? []).map(name => {
    if (!components.some(item => item.name === name)) throw new Error('Missing support page for ' + name)
    return `[${name}](/docs/components/fict/${name})`
  })
  const support = links.length
    ? `\n<Step>Add the supporting files.</Step>\n\nFollow the manual steps for ${links.join(', ')}.\n`
    : ''
  const files = entry.payload.files.map(file =>
    `<ComponentSource name="${entry.name}" path="${file.path}" title="${file.path.replace(/^src\//, '')}" />`,
  ).join('\n\n')
  const hint = entry.name === 'component-icons'
    ? '\n\nUse `fictcn apply --icon-library tabler` to switch sets across components.'
    : entry.name === 'markdown'
      ? '\n\nUse `<Markdown typeset value={text} />` with the [Typeset stylesheet](/docs/typeset) for long-form reading and scrollable tables.'
      : ''
  const extra = missingUsageDependencies(usage, entries, [entry.name])
  const commands = [
    extra.registryDependencies.length && 'fictcn add ' + extra.registryDependencies.join(' '),
    extra.dependencies.length && 'npm install ' + extra.dependencies.join(' '),
  ].filter(Boolean)
  const usageSetup = commands.length
    ? '\n\nTo run the Usage example, also install its supporting files.\n\n```bash\n' + commands.join('\n') + '\n```'
    : ''
  const installation = `## Installation

<CodeTabs>

<TabsList>
  <TabsTrigger value="cli">Command</TabsTrigger>
  <TabsTrigger value="manual">Manual</TabsTrigger>
</TabsList>
<TabsContent value="cli">

[Set up fictcn](/docs/installation#set-up-fictcn) before running this command.

\`\`\`bash
fictcn add ${entry.name}
\`\`\`

</TabsContent>
<TabsContent value="manual">

<Steps>

<Step>Start from a Fict project with Tailwind CSS 4 and the shared utilities.</Step>

See [installation](/docs/installation) for the stylesheet, import alias and shared helpers.
${dependencyStep}${support}
<Step>Copy the Fict shadcn component into your project.</Step>

${files}

</Steps>

</TabsContent>
</CodeTabs>${hint}${usageSetup}

`
  if (!entry.payload.files.some(file => file.path.startsWith('src/components/ui/'))) {
    // Guides for hooks and helpers have hand-written usage and examples.
    if (!/## Installation\n[\s\S]*?## Usage\n/.test(existing)) throw new Error('Missing guide for ' + entry.name)
    fs.writeFileSync(targetPath, existing.replace(/## Installation\n[\s\S]*?## Usage\n/, () => installation + '## Usage\n'))
    continue
  }
  const examples = previews
    .slice(1)
    .map(name => name === 'sidebar-rsc'
      ? '### Async projects with Suspense\n\nFict uses `$async` and `Suspense` here. Synchronous SSR returns skeletons, while `renderToStringAsync` waits for the project list. The registry retains the `sidebar-rsc` ID for compatibility with the React example.\n\n<ComponentPreview name="sidebar-rsc" />'
      : `### ${humanize(name.replace(new RegExp(`^${escapeRegExp(entry.name)}-?`), ''))}\n\n<ComponentPreview name="${name}" />`)
    .join('\n\n')
  const examplesSection = examples ? `## Examples\n\n${examples}` : ''

  const source = `---
title: ${title}
description: ${entry.description}
component: true
---

<ComponentPreview name="${previews[0]}" />

${installation}## Usage

\`\`\`tsx
${usage}
\`\`\`

${examplesSection}
`
  const sections = [source.trimEnd(), reference].filter(Boolean)
  fs.writeFileSync(targetPath, sections.join('\n\n') + '\n', 'utf8')
}

fs.writeFileSync(
  path.join(outputRoot, 'meta.json'),
  `${JSON.stringify({ title: 'Fict shadcn', pages: [...new Set([...components.map(entry => entry.name), ...Object.keys(previewCatalog)])].sort() }, null, 2)}\n`,
  'utf8',
)

stdout.write(`Generated ${components.length} Fict component documentation pages\n`)

function humanize(value) {
  const normalized = value.replace(/[-_]+/g, ' ').trim()
  return normalized ? normalized.replace(/\b\w/g, character => character.toUpperCase()) : 'Example'
}

function toIdentifier(value) {
  return value.replace(/[^a-zA-Z0-9]+/g, '') || 'Component'
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
