import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ExampleMoreHorizontalIcon } from '@/lib/example-icons'
import { Field } from '@/components/ui/field'
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'

const groups = [
  { title: 'Getting started', pages: ['Overview', 'Installation', 'Project structure'] },
  { title: 'Build your application', pages: ['Routing', 'Data fetching', 'Rendering', 'Testing', 'Deploying'] },
  { title: 'API reference', pages: ['Components', 'Functions', 'CLI'] },
  { title: 'Architecture', pages: ['Accessibility', 'Supported browsers', 'Fict compiler'] },
]

export default function SidebarFloatingExampleExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let joined = $state(false)
  function subscribe(event: SubmitEvent) {
    event.preventDefault()
    joined = true
  }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-[30rem]" variant="floating">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" onClick={() => choose('Overview')}>
                <span class="grid">
                  <span class="font-medium">Documentation</span>
                  <span class="text-xs text-muted-foreground">v1.0.0</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Guides</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {groups.map(group => (
                  <SidebarMenuItem key={group.title}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuButton isActive={group.pages.includes(active)}>
                          {group.title}
                          <ExampleMoreHorizontalIcon class="ms-auto" />
                        </SidebarMenuButton>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="right" align="start">
                        {group.pages.map(page => (
                          <DropdownMenuItem key={page} onSelect={() => choose(page)}>{page}</DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Stay in the loop</CardTitle>
              <CardDescription>Preview the newsletter signup.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={subscribe}>
                <Field>
                  <SidebarInput required type="email" aria-label="Email" placeholder="Email" />
                  <Button size="sm" type="submit">Subscribe</Button>
                  {joined && <span role="status">Preview complete</span>}
                </Field>
              </form>
            </CardContent>
          </Card>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">{active}</span>
        </header>
        <div class="m-3 flex-1 rounded-lg bg-muted/40" />
      </SidebarInset>
    </SidebarProvider>
  )
}
