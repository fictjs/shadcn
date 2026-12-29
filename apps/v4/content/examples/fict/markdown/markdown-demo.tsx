import { Markdown } from '@/components/ui/markdown'

const notes = [
  '## Release notes',
  '',
  'A **faster** way to build interfaces with [Fict](https://fictjs.com).',
  '',
  '| Package | Status |',
  '| --- | ---: |',
  '| Runtime | Ready |',
  '| Compiler | Ready |',
  '',
  '- [x] Verify the build',
  '- [ ] Publish the release',
  '',
  '```sh',
  'pnpm build',
  '```',
].join('\n')

export default function MarkdownDemoExample() {
  return (
    <Markdown class="max-w-xl" value={notes} />
  )
}
