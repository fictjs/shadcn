import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { OverlayOwners, useOverlayBranch, useOverlayOwners } from '@/lib/primitives/overlay-branches'

function AccessMenu(props: { onChoose: (role: string) => void }) {
  const owners = useOverlayOwners()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>Change role</DropdownMenuTrigger>
      <DropdownMenuContent data-overlay-owners={owners} align="end">
        <DropdownMenuItem onSelect={() => props.onChoose('Viewer')}>Viewer</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => props.onChoose('Editor')}>Editor</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function OverlayBranchesDemo() {
  let role = $state('Viewer')
  const branch = useOverlayBranch()
  const inside = branch.guard()
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Manage access</PopoverTrigger>
      <PopoverContent data-overlay-owners={branch.owners} onInteractOutside={inside}
        onPointerDownOutside={inside} onFocusOutside={inside} class="w-64">
        <p class="text-sm font-medium">Link access</p>
        <div class="mt-3 flex items-center justify-between gap-3">
          <output class="text-sm text-muted-foreground">{role}</output>
          <OverlayOwners.Provider value={branch.descendants}>
            <AccessMenu onChoose={value => { role = value }} />
          </OverlayOwners.Provider>
        </div>
      </PopoverContent>
    </Popover>
  )
}
