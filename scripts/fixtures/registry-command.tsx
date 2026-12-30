import { $state } from 'fict'
import {
  Command, CommandTrigger, CommandDialog, CommandInput, CommandList, CommandItem,
  CommandEmpty, CommandGroup, CommandShortcut,
} from '@/components/ui/command'

export default function CommandFixture() {
  let selected = $state('')
  let open = $state(false)
  let search = $state('')
  return (
    <div>
      <Command label="Search results" loop onValueChange={value => { selected = value }}>
        <CommandInput value={search} onValueChange={value => { search = value }} aria-label="Quick search" />
        <CommandList>
          <CommandEmpty>No items</CommandEmpty>
          <CommandGroup heading="Documents">
            <CommandItem value="a" textValue="First document">Alpha</CommandItem>
            <CommandItem value="b" isDisabled>Beta</CommandItem>
          </CommandGroup>
          <CommandGroup heading="Other">
            <CommandItem value="c" data-checked="true" keywords={['Coffee']}>Café</CommandItem>
            <CommandItem value="d">Delta</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <button type="button" onClick={() => { search = 'delta' }}>Limit results</button>
      <output>{selected}</output>
      <Command>
        <CommandTrigger>Quick menu</CommandTrigger>
        <CommandDialog title="Choose action">
          <CommandInput placeholder="Action" />
          <CommandList aria-label="Available actions"><CommandItem onSelect={value => { selected = value }}>Run job</CommandItem></CommandList>
        </CommandDialog>
      </Command>
      <button type="button" onClick={() => { open = true }}>Standalone menu</button>
      <CommandDialog open={open} onOpenChange={value => { open = value }} title="Jump to">
        <CommandInput placeholder="Destination" />
        <CommandList>
          <CommandItem value="profile" data-checked="true" onSelect={value => { selected = value }}>Profile<CommandShortcut>⌘P</CommandShortcut></CommandItem>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
