import { $state } from 'fict'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  BadgeCheckIcon, BellIcon, BookOpen, BotIcon, ChevronRightIcon, ChevronsUpDownIcon, CommandIcon,
  CreditCardIcon, ExampleAudioLinesIcon, FolderIcon, FrameIcon, GalleryVerticalEndIcon, LogOutIcon,
  MapIcon, MoreHorizontalIcon, PieChartIcon, PlusIcon, Settings2Icon, ShareIcon, SparklesIcon,
  TerminalSquareIcon, Trash2Icon,
} from '@/lib/example-icons'

const groups = [
  { title: 'Playground', icon: () => <TerminalSquareIcon />, items: ['History', 'Starred', 'Settings'] },
  { title: 'Models', icon: () => <BotIcon />, items: ['Genesis', 'Explorer', 'Quantum'] },
  { title: 'Documentation', icon: () => <BookOpen />, items: ['Introduction', 'Get Started', 'Tutorials', 'Changelog'] },
  { title: 'Settings', icon: () => <Settings2Icon />, items: ['General', 'Team', 'Billing', 'Limits'] },
]
const projects = [
  { name: 'Design Engineering', icon: () => <FrameIcon /> },
  { name: 'Sales & Marketing', icon: () => <PieChartIcon /> },
  { name: 'Travel', icon: () => <MapIcon /> },
]

function TeamIcon(props: { index: number }) {
  return props.index === 0 ? <GalleryVerticalEndIcon /> : props.index === 1 ? <ExampleAudioLinesIcon /> : <CommandIcon />
}

export default function SidebarDemoExample() {
  let teams = $state([
    { name: 'Acme Inc', plan: 'Enterprise' },
    { name: 'Acme Corp.', plan: 'Startup' },
    { name: 'Evil Corp.', plan: 'Free' },
  ])
  let team = $state(0)
  let collapsed = $state(false)
  let mobile = $state(false)
  let openGroups = $state(['Playground'])
  let removed = $state<string[]>([])
  let active = $state('History')
  let creating = $state(false)
  let shared = $state('')

  function choose(item: string) {
    active = item
    mobile = false
    creating = false
    shared = ''
  }
  function toggleGroup(name: string, next: boolean) {
    if (next && !mobile) collapsed = false
    const rest = openGroups.filter(item => item !== name)
    openGroups = next ? [...rest, name] : rest
  }
  function addTeam(event: SubmitEvent) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget as HTMLFormElement).get('name') ?? '').trim()
    if (!name) return
    teams = [...teams, { name, plan: 'Free' }]
    team = teams.length - 1
    choose(name)
  }

  return (
    <SidebarProvider
      cookieName={false} class="min-h-0 overflow-hidden rounded-xl border"
      mobileQuery="(max-width: 30rem)" style="--sidebar-width:252px"
      open={!collapsed} onOpenChange={value => { collapsed = !value }}
      openMobile={mobile} onOpenMobileChange={value => { mobile = value }}
    >
      <Sidebar position="sticky" class="h-[28rem]" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton aria-label="Switch team" size="lg">
                    <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground group-data-[collapsible=icon]:size-4">
                      <TeamIcon index={team} />
                    </span>
                    <span class="grid min-w-0 flex-1 group-data-[collapsible=icon]:sr-only">
                      <span class="truncate font-medium">{teams[team].name}</span>
                      <span class="text-xs">{teams[team].plan}</span>
                    </span>
                    <ChevronsUpDownIcon class="group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" class="w-56">
                  <DropdownMenuLabel>Teams</DropdownMenuLabel>
                  {teams.map((entry, index) => (
                    <DropdownMenuItem key={index} onSelect={() => { team = index }}>
                      <TeamIcon index={index} /> <span class="truncate">{entry.name}</span>
                      {index === team && <DropdownMenuShortcut>Active</DropdownMenuShortcut>}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => {
                    choose('Add team')
                    creating = true
                  }}><PlusIcon />Add team</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {groups.map(group => (
                <SidebarMenuItem key={group.title}>
                  <Collapsible
                    open={(!collapsed || mobile) && openGroups.includes(group.title)}
                    onOpenChange={value => toggleGroup(group.title, value)}
                  >
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton class="group/trigger" tooltip={group.title}>
                        {group.icon()}
                        <span class="group-data-[collapsible=icon]:sr-only">{group.title}</span>
                        <ChevronRightIcon class="ms-auto transition-transform group-aria-expanded/trigger:rotate-90 group-data-[collapsible=icon]:hidden rtl:-scale-x-100" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {group.items.map(item => (
                          <SidebarMenuSubItem key={item}>
                            <SidebarMenuSubButton asChild isActive={active === item}>
                              <button type="button" onClick={() => choose(item)}>{item}</button>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup class="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarMenu>
              {projects.filter(project => !removed.includes(project.name)).map(project => (
                <SidebarMenuItem key={project.name}>
                  <SidebarMenuButton isActive={active === project.name} onClick={() => choose(project.name)}>
                    {project.icon()}<span>{project.name}</span>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuAction showOnHover aria-label={'More actions for ' + project.name}><MoreHorizontalIcon /></SidebarMenuAction>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="right" align="start">
                      <DropdownMenuItem onSelect={() => choose(project.name)}><FolderIcon />View Project</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => {
                        choose('Share Project')
                        shared = project.name
                      }}>
                        <ShareIcon />Share Project
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => {
                        removed = [...removed, project.name]
                        choose('Removed ' + project.name)
                      }}>
                        <Trash2Icon />Delete Project
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => choose('All projects')}><MoreHorizontalIcon />More</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" aria-label="User menu">
                    <Avatar class="size-8 rounded-lg group-data-[collapsible=icon]:size-5"><AvatarFallback>CN</AvatarFallback></Avatar>
                    <span class="grid flex-1 group-data-[collapsible=icon]:sr-only">
                      <span class="font-medium">shadcn</span>
                      <span class="text-xs">m@example.com</span>
                    </span>
                    <ChevronsUpDownIcon class="group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start" class="w-56">
                  <DropdownMenuLabel>shadcn</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => choose('Upgrade to Pro')}><SparklesIcon />Upgrade to Pro</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem onSelect={() => choose('Account')}><BadgeCheckIcon />Account</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => choose('Billing')}><CreditCardIcon />Billing</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => choose('Notifications')}><BellIcon />Notifications</DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => choose('Signed out')}><LogOutIcon />Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset class="gap-4 p-4">
        <header class="flex min-w-0 items-center gap-2">
          <SidebarTrigger />
          <h2 class="truncate text-sm font-medium" aria-live="polite">{active}</h2>
        </header>
        {creating && (
          <form class="grid gap-2" onSubmit={addTeam}>
            <Input aria-label="Team name" name="name" required pattern=".*\S.*" maxLength={60} />
            <Button type="submit">Create team</Button>
            <Button type="button" variant="outline" onClick={() => choose('History')}>Cancel</Button>
          </form>
        )}
        {shared && <Input aria-label="Project to share" readOnly value={shared} onFocus={event => event.currentTarget.select()} />}
        {active === 'All projects' && (
          <ul class="grid gap-2 text-sm">
            {projects.filter(project => !removed.includes(project.name)).map(project => <li key={project.name}>{project.name}</li>)}
          </ul>
        )}
        {removed.length > 0 && <Button size="sm" variant="outline" onClick={() => { removed = [] }}>Restore projects</Button>}
        <div class="flex-1 rounded-lg bg-muted/50" />
      </SidebarInset>
    </SidebarProvider>
  )
}
