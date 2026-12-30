import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList,
  NavigationMenuPositioner, NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'

function Projects() {
  return (
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Projects</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuLink class="w-40" href="/projects">All projects</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  )
}

export default function NavigationPosition() {
  return (
    <div class="mx-auto flex w-80 flex-col gap-24 py-28">
      <NavigationMenu aria-label="End" class="w-80 max-w-none" align="end" sideOffset={12} alignOffset={8}>
        <Projects />
      </NavigationMenu>
      <NavigationMenu aria-label="RTL" class="w-80 max-w-none" dir="rtl" align="end" sideOffset={9} alignOffset={6}>
        <Projects />
      </NavigationMenu>
      <NavigationMenu aria-label="Above" class="w-80 max-w-none" side="top" align="center" sideOffset={11}>
        <Projects />
      </NavigationMenu>
      <NavigationMenu aria-label="Side" class="w-80 max-w-none" viewport={false}>
        <Projects />
        <NavigationMenuPositioner side="right" sideOffset={10} align="center" alignOffset={2} style="z-index:51" />
      </NavigationMenu>
    </div>
  )
}
