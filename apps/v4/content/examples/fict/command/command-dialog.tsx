import { $state, onMount, onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from '@/components/ui/command'

export default function CommandDialogExample() {
  let open = $state(false)
  let selected = $state('')
  function choose(value: string) { selected = value }
  function toggle(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.repeat) return
    if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      open = !open
    }
  }
  onMount(() => { if (typeof document !== 'undefined') document.addEventListener('keydown', toggle) })
  onDestroy(() => { if (typeof document !== 'undefined') document.removeEventListener('keydown', toggle) })
  return (
    <div class="grid gap-2">
      <Button variant="outline" onClick={() => { open = true }}>Search commands <span class="ms-3">⌘ K</span></Button>
      <output class="text-center text-sm">{selected}</output>
      <CommandDialog open={open} onOpenChange={next => { open = next }} title="Quick actions">
        <CommandInput placeholder="Search actions" />
        <CommandList>
          <CommandEmpty>No actions found.</CommandEmpty>
          <CommandGroup heading="Workspace">
            <CommandItem value="Files" keywords={['documents']} onSelect={choose}>Files<CommandShortcut>F</CommandShortcut></CommandItem>
            <CommandItem value="Settings" onSelect={choose}>Settings</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
