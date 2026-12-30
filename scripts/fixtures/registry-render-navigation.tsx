import { createSignal } from 'fict/advanced'
import {
  NavigationMenu, NavigationMenuItem, NavigationMenuList, NavigationMenuTrigger,
  NavigationMenuLink, NavigationMenuContent,
} from '@/components/ui/navigation-menu'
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
          <DropdownMenuItem href="#archived" isDisabled onAction={() => actions('disabled')}>Archived</DropdownMenuItem>
          <DropdownMenuItem href="#cancel" onSelect={event => event.preventDefault()} onAction={() => actions('cancelled')}>Cancel</DropdownMenuItem>
          <DropdownMenuItem href="#docs" onAction={() => actions('opened')}>Docs</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink active render={<a href="#start" />}>Home</NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger render={<Button />}>More</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink render={<a href="#guides" />}>Guides</NavigationMenuLink>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <output>{actions()}</output>
    </div>
  )
}
