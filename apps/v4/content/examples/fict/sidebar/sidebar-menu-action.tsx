import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { FrameIcon, LifeBuoyIcon, MapIcon, MoreHorizontalIcon, PieChartIcon, SendIcon } from '@/lib/example-icons'

const projects = [
  { name: 'Design Engineering', icon: () => <FrameIcon /> },
  { name: 'Sales & Marketing', icon: () => <PieChartIcon /> },
  { name: 'Travel', icon: () => <MapIcon /> },
  { name: 'Support', icon: () => <LifeBuoyIcon /> },
  { name: 'Feedback', icon: () => <SendIcon /> },
]

export default function SidebarMenuActionExample() {
  let active = $state('Design Engineering')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let entries = $state(projects.map((project, index) => ({ name: project.name, index })))
  let editing = $state('')
  let draft = $state('')
  function startEdit(name: string) {
    editing = name
    draft = name
    choose(name)
  }
  function rename(event: Event) {
    event.preventDefault()
    const next = draft.trim()
    if (!next || entries.some(entry => entry.name === next)) return
    entries = entries.map(entry => (entry.name === editing ? { ...entry, name: next } : entry))
    choose(next)
    editing = ''
  }
  function remove(name: string) {
    entries = entries.filter(entry => entry.name !== name)
    if (editing === name) editing = ''
    choose(`Deleted ${name}`)
  }
  return (
    <SidebarProvider
      class="min-h-0 overflow-hidden rounded-xl border"
      cookieName={false}
      openMobile={mobile}
      onOpenMobileChange={value => {
        mobile = value
      }}
    >
      <Sidebar position="sticky" class="h-80">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {entries.map(entry => (
                  <SidebarMenuItem key={entry.name}>
                    <SidebarMenuButton
                      tooltip={entry.name}
                      isActive={active === entry.name}
                      onClick={() => choose(entry.name)}
                    >
                      {projects[entry.index]?.icon()}
                      <span class="group-data-[collapsible=icon]:sr-only">{entry.name}</span>
                    </SidebarMenuButton>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuAction aria-label={`More actions for ${entry.name}`}>
                          <MoreHorizontalIcon />
                        </SidebarMenuAction>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="right" align="start">
                        <DropdownMenuItem onSelect={() => choose(`${entry.name} overview`)}>
                          View project
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => choose(`${entry.name} settings`)}>
                          Project settings
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => startEdit(entry.name)}>Edit project</DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={() => remove(entry.name)}>
                          Delete project
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">
            {active}
          </span>
        </header>
        {editing ? (
          <form onSubmit={rename} class="m-3 grid gap-3">
            <Input
              aria-label="Project name"
              value={draft}
              onInput={event => {
                draft = event.currentTarget.value
              }}
            />
            <div class="flex flex-wrap gap-2">
              <Button type="submit" disabled={!draft.trim() || entries.some(entry => entry.name === draft.trim())}>
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  editing = ''
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div class="m-3 flex-1 rounded-lg bg-muted/40" />
        )}
      </SidebarInset>
    </SidebarProvider>
  )
}
