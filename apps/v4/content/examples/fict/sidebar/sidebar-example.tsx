import { $state } from 'fict'
import { Badge } from '@/components/ui/badge'
import { Item, ItemContent, ItemDescription, ItemTitle } from '@/components/ui/item'
import { Label } from '@/components/ui/label'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'

const pages = ['Overview', 'Installation', 'Colors', 'Dark mode', 'Typography', 'CLI']

export default function SidebarExampleExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let query = $state('')
  function filter(event: Event) { query = (event.currentTarget as HTMLInputElement).value }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-80">
        <SidebarHeader>
          <Item size="sm">
            <ItemContent><ItemTitle>Studio</ItemTitle><ItemDescription>Documentation</ItemDescription></ItemContent>
          </Item>
          <Label for="sidebar-docs" class="sr-only">Search the docs</Label>
          <SidebarInput id="sidebar-docs" value={query} onInput={filter} placeholder="Search the docs…" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Documentation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {pages.filter(page => page.toLowerCase().includes(query.trim().toLowerCase())).map(page => (
                  <SidebarMenuItem key={page}>
                    <SidebarMenuButton isActive={active === page} onClick={() => choose(page)}>{page}</SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">{active}</span>
        </header>
        <div class="grid gap-2 p-4">
          <Badge variant="secondary" class="w-fit">Guide</Badge>
          <h2 class="text-xl font-semibold">{active}</h2>
          <p class="text-sm text-muted-foreground">Browse the guides in the navigation panel.</p>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
