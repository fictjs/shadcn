import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChevronRightIcon, FileIcon, FolderIcon } from '@/lib/example-icons'

type Entry = string | { name: string; children: Entry[] }

const files = ['app.tsx', 'layout.tsx', 'globals.css', 'package.json', 'tsconfig.json', 'README.md', '.gitignore']
const tree: Entry[] = [
  {
    name: 'components',
    children: [
      { name: 'ui', children: ['button.tsx', 'card.tsx', 'dialog.tsx', 'input.tsx', 'select.tsx', 'table.tsx'] },
      'login-form.tsx',
      'register-form.tsx',
    ],
  },
  { name: 'lib', children: ['utils.ts', 'cn.ts', 'api.ts'] },
  { name: 'hooks', children: ['use-media-query.ts', 'use-debounce.ts', 'use-local-storage.ts'] },
  { name: 'types', children: ['index.d.ts', 'api.d.ts'] },
  { name: 'public', children: ['favicon.ico', 'logo.svg', 'images'] },
  ...files,
]
const symbols: Record<string, string[]> = {
  'app.tsx': ['App'],
  'layout.tsx': ['Layout'],
  'components/ui/button.tsx': ['buttonVariants', 'Button'],
  'components/ui/card.tsx': ['Card', 'CardHeader', 'CardContent'],
  'lib/cn.ts': ['cn'],
}

export default function CollapsibleFileTreeExample() {
  let selected = $state('app.tsx')
  let expanded = $state<string[]>([])

  function toggle(path: string, open: boolean) {
    expanded = open ? [...expanded, path] : expanded.filter(folder => folder !== path)
  }
  function entries(items: Entry[], parent: string) {
    return items.map(entry => {
      if (typeof entry === 'string') {
        const file = parent + entry
        return (
          <Button
            key={file} size="sm" variant="ghost" aria-pressed={selected === file}
            class="w-full justify-start gap-2 aria-pressed:bg-accent" onClick={() => { selected = file }}
          >
            <FileIcon /><span class="truncate">{entry}</span>
          </Button>
        )
      }
      const folder = parent + entry.name
      return (
        <Collapsible key={folder} open={expanded.includes(folder)} onOpenChange={open => toggle(folder, open)}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" class="group w-full justify-start">
              <ChevronRightIcon class="transition-transform group-aria-expanded:rotate-90 rtl:-scale-x-100" />
              <FolderIcon />{entry.name}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent class="ms-4 mt-1 grid gap-1">
            {entries(entry.children, folder + '/')}
          </CollapsibleContent>
        </Collapsible>
      )
    })
  }

  return (
    <Card size="sm" class="w-full max-w-64">
      <Tabs defaultValue="explorer" class="gap-3">
        <CardHeader>
          <TabsList aria-label="File tree view" class="w-full">
            <TabsTrigger value="explorer">Explorer</TabsTrigger>
            <TabsTrigger value="outline">Outline</TabsTrigger>
          </TabsList>
        </CardHeader>
        <CardContent>
          <TabsContent value="explorer" class="grid max-h-80 gap-1 overflow-y-auto">
            {entries(tree, '')}
          </TabsContent>
          <TabsContent value="outline" class="grid gap-2 text-sm">
            <strong class="break-all">{selected}</strong>
            {symbols[selected] ? (
              <ul class="grid gap-1">
                {symbols[selected].map(name => <li key={name}>{name}</li>)}
              </ul>
            ) : <p class="text-muted-foreground">No symbols found.</p>}
          </TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  )
}
