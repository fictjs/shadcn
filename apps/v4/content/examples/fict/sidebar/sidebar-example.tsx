import { $state } from 'fict'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { CheckIcon, ChevronsUpDownIcon, SearchIcon } from '@/lib/example-icons'
import { Label } from '@/components/ui/label'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'

const versions = ['1.0.1', '1.1.0-alpha', '2.0.0-beta1']
const groups = [
  { title: 'Getting started', pages: ['Overview', 'Installation', 'Project structure'] },
  { title: 'Build your application', pages: ['Routing', 'Data fetching', 'Rendering', 'Styling', 'Colors', 'Dark mode', 'Typography', 'Testing', 'Deploying', 'Examples'] },
  { title: 'API reference', pages: ['Components', 'Functions', 'CLI'] },
  { title: 'Architecture', pages: ['Accessibility', 'Supported browsers', 'Fict compiler'] },
]

export default function SidebarExampleExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let version = $state(versions[0])
  let query = $state('')
  const matches = (page: string) => page.toLowerCase().includes(query.trim().toLowerCase())
  function filter(event: Event) { query = (event.currentTarget as HTMLInputElement).value }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-80">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" aria-label="Documentation version">
                    <span class="grid">
                      <span class="font-medium">Documentation</span>
                      <span class="text-xs text-muted-foreground">v{version}</span>
                    </span>
                    <ChevronsUpDownIcon class="ms-auto" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {versions.map(value => (
                    <DropdownMenuItem key={value} onSelect={() => { version = value }}>
                      v{value}
                      {version === value && <CheckIcon class="ms-auto" aria-label="Selected" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
          <Label for="sidebar-docs" class="sr-only">Search the docs</Label>
          <div class="relative">
            <SidebarInput id="sidebar-docs" class="ps-8" value={query} onInput={filter} placeholder="Search the docs…" />
            <SearchIcon class="pointer-events-none absolute start-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          {groups.filter(group => group.pages.some(matches)).map(group => (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.pages.filter(matches).map(page => (
                    <SidebarMenuItem key={page}>
                      <SidebarMenuButton isActive={active === page} onClick={() => choose(page)}>{page}</SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
          {!groups.some(group => group.pages.some(matches)) && (
            <p role="status" class="p-4 text-sm text-muted-foreground">No guides found.</p>
          )}
        </SidebarContent>
        <SidebarRail />
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">{active}</span>
        </header>
        <div class="grid gap-2 p-4">
          <Badge variant="secondary" class="w-fit">Guide · v{version}</Badge>
          <h2 class="text-xl font-semibold">{active}</h2>
          <p class="text-sm text-muted-foreground">Browse the guides in the navigation panel.</p>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
