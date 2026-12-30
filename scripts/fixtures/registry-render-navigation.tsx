import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'

export default function NavigationTargets() {
  const actions = createSignal('')
  return (
    <div class="p-4">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            render={<a href="#overview" onClick={() => actions(actions() + 'click')} />}
            onSelect={() => actions(actions() + 'select')}
          >Overview</DropdownMenuItem>
          <DropdownMenuItem render={<a href="#help">Help</a>} closeOnClick={false} />
        </DropdownMenuContent>
      </DropdownMenu>
      <output>{actions()}</output>
    </div>
  )
}
