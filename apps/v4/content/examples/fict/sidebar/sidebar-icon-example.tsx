import { $state } from 'fict'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarTrigger } from '@/components/ui/sidebar'
import {
  BookOpen, BotIcon, ChevronRightIcon, ChevronsUpDownIcon, FrameIcon, GalleryVerticalEndIcon,
  MapIcon, MoreHorizontalIcon, PieChartIcon, Settings2Icon, TerminalSquareIcon,
} from '@/lib/example-icons'

const workspaces = [
  { name: 'North Studio', plan: 'Enterprise' },
  { name: 'Design Lab', plan: 'Team' },
  { name: 'Field Notes', plan: 'Free' },
]
const platform = [
  { title: 'Playground', icon: () => <TerminalSquareIcon />, pages: ['History', 'Starred', 'Preferences'] },
  { title: 'Models', icon: () => <BotIcon />, pages: ['Genesis', 'Explorer', 'Quantum'] },
  { title: 'Documentation', icon: () => <BookOpen />, pages: ['Introduction', 'Get Started', 'Installation', 'Tutorials', 'Changelog', 'Accessibility'] },
  { title: 'Settings', icon: () => <Settings2Icon />, pages: ['General', 'Team', 'Billing', 'Limits'] },
]
const projects = [
  { name: 'Design Engineering', icon: () => <FrameIcon /> },
  { name: 'Sales & Marketing', icon: () => <PieChartIcon /> },
  { name: 'Travel', icon: () => <MapIcon /> },
]

export default function SidebarIconExampleExample() {
  let active = $state('Introduction')
  let mobile = $state(false)
  let expanded = $state(true)
  let groups = $state(['Documentation'])
  function setGroup(name: string, open: boolean) {
    if (open && !mobile) expanded = true
    const rest = groups.filter(group => group !== name)
    groups = open ? [...rest, name] : rest
  }
  function choose(page: string) {
    active = page
    mobile = false
  }
  let team = $state(workspaces[0].name)
  function changeTeam(name: string) { team = name }
  return (
    <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} open={expanded} onOpenChange={value => { expanded = value }} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
      <Sidebar position="sticky" class="h-[36rem]" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton aria-label="Change workspace" size="lg">
                    <GalleryVerticalEndIcon />
                    <span class="grid group-data-[collapsible=icon]:sr-only">
                      <span class="truncate font-medium">{team}</span>
                      <span class="truncate text-xs">{workspaces.find(item => item.name === team)?.plan}</span>
                    </span>
                    <ChevronsUpDownIcon class="ms-auto group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={team} onValueChange={changeTeam}>
                    {workspaces.map(item => (
                      <DropdownMenuRadioItem key={item.name} value={item.name}>{item.name}</DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {platform.map(section => (
                  <SidebarMenuItem key={section.title}>
                    <Collapsible
                      open={(expanded || mobile) && groups.includes(section.title)}
                      onOpenChange={value => setGroup(section.title, value)}
                    >
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton class="group/trigger" tooltip={section.title} isActive={section.pages.includes(active)}>
                          {section.icon()}
                          <span class="group-data-[collapsible=icon]:sr-only">{section.title}</span>
                          <ChevronRightIcon class="ms-auto transition-transform group-aria-expanded/trigger:rotate-90 group-data-[collapsible=icon]:hidden rtl:-scale-x-100" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {section.pages.map(page => (
                            <SidebarMenuSubItem key={page}>
                              <SidebarMenuSubButton asChild isActive={active === page}>
                                <button type="button" onClick={() => choose(page)}>{page}</button>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </Collapsible>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {projects.map(project => (
                  <SidebarMenuItem key={project.name}>
                    <SidebarMenuButton tooltip={project.name} isActive={active === project.name} onClick={() => choose(project.name)}>
                      {project.icon()}
                      <span class="group-data-[collapsible=icon]:sr-only">{project.name}</span>
                    </SidebarMenuButton>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <SidebarMenuAction aria-label={'More actions for ' + project.name}><MoreHorizontalIcon /></SidebarMenuAction>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent side="right" align="start">
                        <DropdownMenuItem onSelect={() => choose(project.name + ' overview')}>View project</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => choose(project.name + ' settings')}>Project settings</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton aria-label="Account menu" size="lg">
                    <Avatar class="size-7"><AvatarFallback>LL</AvatarFallback></Avatar>
                    <span>Logan Lee</span>
                    <ChevronsUpDownIcon class="ms-auto group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" side="top">
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => choose('Profile')}>Profile</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => choose('Billing')}>Billing</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => choose('Preferences')}>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => choose('Signed out')}>Log out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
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
