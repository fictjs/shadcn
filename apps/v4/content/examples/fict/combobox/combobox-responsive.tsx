import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useIsMobile } from '@/lib/hooks/use-mobile'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'

const statuses = ['Backlog', 'Todo', 'In progress', 'Done', 'Canceled']

function StatusList(props: { choose: (next: string) => void }) {
  return (
    <Command label="Select status">
      <CommandInput placeholder="Filter status" />
      <CommandList>
        <CommandEmpty>No status found</CommandEmpty>
        {statuses.map(status => <CommandItem key={status} value={status} onSelect={props.choose}>{status}</CommandItem>)}
      </CommandList>
    </Command>
  )
}

export default function ComboboxResponsiveExample() {
  const mobile = useIsMobile()
  let open = $state(false)
  let status = $state('')
  function toggle(next: boolean) { open = next }
  function choose(next: string) {
    status = next
    open = false
  }
  return (
    <div>
      {mobile() ? (
        <Drawer open={open} onOpenChange={toggle}>
          <DrawerTrigger asChild><Button variant="outline">{status || 'Set status'}</Button></DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Update status</DrawerTitle>
              <DrawerDescription>Find a stage for this task.</DrawerDescription>
            </DrawerHeader>
            <StatusList choose={choose} />
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover open={open} onOpenChange={toggle}>
          <PopoverTrigger asChild><Button variant="outline" class="w-40 justify-start">{status || 'Set status'}</Button></PopoverTrigger>
          <PopoverContent class="w-56 p-0" align="start">
            <StatusList choose={choose} />
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
