import { $state } from 'fict'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  ChevronDownIcon,
  ChevronUpIcon,
  FileTextIcon,
  GalleryVerticalEndIcon,
  HomeIcon,
  InboxIcon,
} from '@/lib/example-icons'

export default function SidebarFooterExample() {
  let active = $state('Overview')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let team = $state('Select workspace')
  function changeTeam(name: string) {
    team = name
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
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton aria-label="Change workspace" size="lg">
                    <GalleryVerticalEndIcon />
                    <span>{team}</span>
                    <ChevronDownIcon class="ms-auto" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={team} onValueChange={changeTeam}>
                    <DropdownMenuRadioItem value="Acme Inc">Acme Inc</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Acme Corp.">Acme Corp.</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="North Studio">North Studio</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="Design Lab">Design Lab</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Overview"
                    isActive={active === 'Overview'}
                    onClick={() => choose('Overview')}
                  >
                    <HomeIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Inbox" isActive={active === 'Inbox'} onClick={() => choose('Inbox')}>
                    <InboxIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Inbox</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Documents"
                    isActive={active === 'Documents'}
                    onClick={() => choose('Documents')}
                  >
                    <FileTextIcon class="size-4 shrink-0" />
                    <span class="group-data-[collapsible=icon]:sr-only">Documents</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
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
                    <Avatar class="size-7">
                      <AvatarFallback>LL</AvatarFallback>
                    </Avatar>
                    <span>Logan Lee</span>
                    <ChevronUpIcon class="ms-auto" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" side="top">
                  <DropdownMenuLabel>Account</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => choose('Account')}>Account</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => choose('Profile')}>Profile</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => choose('Billing')}>Billing</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => choose('Preferences')}>Preferences</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => choose('Signed out')}>Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset class="min-h-80">
        <header class="flex min-h-12 items-center gap-3 border-b px-3">
          <SidebarTrigger />
          <span class="truncate text-sm font-medium" aria-live="polite">
            {active}
          </span>
        </header>
        <div class="m-3 flex-1 rounded-lg bg-muted/40" />
      </SidebarInset>
    </SidebarProvider>
  )
}
