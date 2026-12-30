import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoreHorizontalIcon } from '@/lib/component-icons'

export default function ComboboxDropdownMenuExample() {
  let label = $state('')
  let open = $state(false)
  const labels = ['Bug', 'Feature', 'Documentation', 'Performance']
  function select(value: string) {
    label = value
    open = false
  }
  return (
    <div class="flex items-center gap-3 rounded-md border p-3">
      <span>Audit release notes</span>
      <output class="text-xs text-muted-foreground">{label}</output>
      <DropdownMenu open={open} onOpenChange={next => { open = next }}>
        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" aria-label="Task actions"><MoreHorizontalIcon class="size-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Task actions</DropdownMenuLabel>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Apply label</DropdownMenuSubTrigger>
            <DropdownMenuSubContent class="w-52 p-0">
              <Command label="Choose a label">
                <CommandInput placeholder="Filter labels" onKeyDown={event => { if (event.key.length === 1) event.stopPropagation() }} />
                <CommandList>
                  <CommandEmpty>No labels found</CommandEmpty>
                  {labels.map(name => <CommandItem key={name} value={name} onSelect={select}>{name}</CommandItem>)}
                </CommandList>
              </Command>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!label} onSelect={() => select('')}>Remove label</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
