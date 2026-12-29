import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item'
import { Kbd } from '@/components/ui/kbd'
import { Spinner } from '@/components/ui/spinner'

const projects = [
  { name: 'Website', detail: 'Production', running: true },
  { name: 'Design library', detail: 'Staging', running: false },
  { name: 'Mobile', detail: 'Preview', running: true },
]

export function NewComponents01Block() {
  const search = createSignal('')
  const active = createSignal(false)
  const visible = () => projects.filter(project => (!active() || project.running) &&
    project.name.toLowerCase().includes(search().toLowerCase()))
  return (
    <section class="mx-auto grid w-full max-w-lg gap-5 p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-lg font-semibold">Deployments</h2>
        <ButtonGroup>
          <Button variant={active() ? 'outline' : 'secondary'} aria-pressed={!active()} onClick={() => active(false)}>All</Button>
          <Button variant={active() ? 'secondary' : 'outline'} aria-pressed={active()} onClick={() => active(true)}>Running</Button>
        </ButtonGroup>
      </div>
      <Field>
        <InputGroup>
          <InputGroupInput aria-label="Filter deployments" placeholder="Find a project" value={search()}
            onInput={(event: Event) => search((event.currentTarget as HTMLInputElement).value)}
            onKeyDown={(event: KeyboardEvent) => { if (event.key === 'Escape') search('') }} />
          <InputGroupAddon align="inline-end"><Kbd>Esc</Kbd></InputGroupAddon>
        </InputGroup>
        <FieldDescription>{visible().length} of {projects.length} projects</FieldDescription>
      </Field>
      <ItemGroup>
        {visible().map(project => (
          <Item variant="outline" key={project.name}>
            <ItemContent><ItemTitle>{project.name}</ItemTitle><ItemDescription>{project.detail}</ItemDescription></ItemContent>
            <ItemActions>{project.running ? <Spinner aria-label="Running" /> : 'Ready'}</ItemActions>
          </Item>
        ))}
      </ItemGroup>
      {!visible().length && (
        <Empty>
          <EmptyHeader><EmptyTitle>No matches</EmptyTitle><EmptyDescription>Try another project name.</EmptyDescription></EmptyHeader>
          <Button variant="link" onClick={() => { search(''); active(false) }}>Reset filters</Button>
        </Empty>
      )}
    </section>
  )
}
