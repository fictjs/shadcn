import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ChevronRightIcon, FileIcon, FolderIcon } from '@/lib/example-icons'

type Entry = { path: string; children?: Entry[] }
const entries: Entry[] = [
  { path: 'components', children: [
    { path: 'components/ui', children: [
      { path: 'components/ui/button.tsx' },
      { path: 'components/ui/card.tsx' },
    ] },
    { path: 'components/sidebar.tsx' },
  ] },
  { path: 'lib', children: [{ path: 'lib/cn.ts' }] },
  { path: 'components.json' },
]

function FileNode(props: { entry: Entry; current: string; choose: (path: string) => void }) {
  const { entry, current, choose } = props
  const label = () => entry.path.split('/').at(-1)
  return entry.children ? (
    <Collapsible defaultOpen>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" class="group w-full justify-start">
          <ChevronRightIcon class="transition-transform group-aria-expanded:rotate-90" />
          <FolderIcon />
          {label()}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div class="ms-3 grid border-s ps-2">
          {entry.children.map(node => <FileNode key={node.path} entry={node} current={current} choose={choose} />)}
        </div>
      </CollapsibleContent>
    </Collapsible>
  ) : (
    <Button
      variant="ghost"
      size="sm"
      class="w-full justify-start font-normal aria-current:bg-accent"
      aria-current={entry.path === current ? 'true' : undefined}
      onClick={() => choose(entry.path)}
    >
      <FileIcon />
      {label()}
    </Button>
  )
}

export default function FileTreeDemoExample() {
  let selected = $state('components/ui/button.tsx')
  function choose(path: string) { selected = path }
  return (
    <nav aria-label="Project files" class="grid w-full max-w-xs gap-1 text-sm">
      {entries.map(entry => <FileNode key={entry.path} entry={entry} current={selected} choose={choose} />)}
      <output class="mt-2 truncate rounded-md bg-muted px-2 py-1 font-mono text-xs">{selected}</output>
    </nav>
  )
}
