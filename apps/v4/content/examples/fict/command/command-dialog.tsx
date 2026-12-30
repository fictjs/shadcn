import { $state, onMount, onDestroy } from 'fict'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { CalculatorIcon, CalendarIcon, CreditCardIcon, SettingsIcon, SmileIcon, UserIcon } from '@/lib/example-icons'

export default function CommandDialogExample() {
  let open = $state(false)
  let selected = $state('')
  function choose(value: string) {
    selected = value
  }
  function toggle(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.repeat) return
    if (['j', 'k'].includes(event.key.toLowerCase()) && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      open = !open
    }
  }
  onMount(() => {
    if (typeof document !== 'undefined') document.addEventListener('keydown', toggle)
  })
  onDestroy(() => {
    if (typeof document !== 'undefined') document.removeEventListener('keydown', toggle)
  })
  return (
    <div class="grid gap-2">
      <Button
        variant="outline"
        onClick={() => {
          open = true
        }}
      >
        Search commands <Kbd class="ms-3">⌘ J</Kbd>
      </Button>
      <output class="text-center text-sm">{selected}</output>
      <CommandDialog
        open={open}
        onOpenChange={next => {
          open = next
        }}
        title="Command Palette"
      >
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem value="Calendar" onSelect={choose}>
              <CalendarIcon />
              <span>Calendar</span>
            </CommandItem>
            <CommandItem value="Search Emoji" onSelect={choose}>
              <SmileIcon />
              <span>Search Emoji</span>
            </CommandItem>
            <CommandItem value="Calculator" onSelect={choose}>
              <CalculatorIcon />
              <span>Calculator</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Settings">
            <CommandItem value="Profile" onSelect={choose}>
              <UserIcon />
              <span>Profile</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem value="Billing" onSelect={choose}>
              <CreditCardIcon />
              <span>Billing</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem value="Settings" onSelect={choose}>
              <SettingsIcon />
              <span>Settings</span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}
