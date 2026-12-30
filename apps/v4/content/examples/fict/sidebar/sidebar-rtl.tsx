import { $state } from 'fict'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DirectionProvider } from '@/components/ui/direction'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import {
  BadgeCheckIcon,
  BellIcon,
  BookOpen,
  BotIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  FolderIcon,
  ForwardIcon,
  FrameIcon,
  GalleryVerticalEndIcon,
  InboxIcon,
  LogOutIcon,
  MapIcon,
  MoreHorizontalIcon,
  PieChartIcon,
  Settings2Icon,
  SparklesIcon,
  SquareTerminalIcon,
  Trash2Icon,
} from '@/lib/example-icons'

const copy = {
  en: {
    teamName: 'Acme Inc',
    teamPlan: 'Enterprise',
    platform: 'Platform',
    projects: 'Projects',
    viewProject: 'View Project',
    shareProject: 'Share Project',
    deleteProject: 'Delete Project',
    more: 'More',
    upgradeToPro: 'Upgrade to Pro',
    account: 'Account',
    billing: 'Billing',
    notifications: 'Notifications',
    logOut: 'Log out',
    playground: 'Playground',
    history: 'History',
    starred: 'Starred',
    settings: 'Settings',
    models: 'Models',
    genesis: 'Genesis',
    explorer: 'Explorer',
    quantum: 'Quantum',
    documentation: 'Documentation',
    introduction: 'Introduction',
    getStarted: 'Get Started',
    tutorials: 'Tutorials',
    changelog: 'Changelog',
    general: 'General',
    team: 'Team',
    limits: 'Limits',
    designEngineering: 'Design Engineering',
    salesMarketing: 'Sales & Marketing',
    travel: 'Travel',
    title: 'Workspace',
    home: 'Home',
    inbox: 'Inbox',
    profile: 'Profile',
    restore: 'Restore projects',
    removed: 'Project deleted',
    toggle: 'Toggle sidebar',
  },
  ar: {
    teamName: 'شركة أكمي',
    teamPlan: 'المؤسسة',
    platform: 'المنصة',
    projects: 'المشاريع',
    viewProject: 'عرض المشروع',
    shareProject: 'مشاركة المشروع',
    deleteProject: 'حذف المشروع',
    more: 'المزيد',
    upgradeToPro: 'ترقية إلى Pro',
    account: 'الحساب',
    billing: 'الفوترة',
    notifications: 'الإشعارات',
    logOut: 'تسجيل الخروج',
    playground: 'ملعب',
    history: 'السجل',
    starred: 'المميز',
    settings: 'الإعدادات',
    models: 'النماذج',
    genesis: 'جينيسيس',
    explorer: 'إكسبلورر',
    quantum: 'كوانتوم',
    documentation: 'التوثيق',
    introduction: 'مقدمة',
    getStarted: 'ابدأ',
    tutorials: 'الدروس',
    changelog: 'سجل التغييرات',
    general: 'عام',
    team: 'الفريق',
    limits: 'الحدود',
    designEngineering: 'هندسة التصميم',
    salesMarketing: 'المبيعات والتسويق',
    travel: 'السفر',
    title: 'مساحة العمل',
    home: 'الرئيسية',
    inbox: 'البريد',
    profile: 'الملف الشخصي',
    restore: 'استعادة المشاريع',
    removed: 'تم حذف المشروع',
    toggle: 'تبديل الشريط الجانبي',
  },
  he: {
    teamName: 'אקמי בע״מ',
    teamPlan: 'ארגוני',
    platform: 'פלטפורמה',
    projects: 'פרויקטים',
    viewProject: 'הצג פרויקט',
    shareProject: 'שתף פרויקט',
    deleteProject: 'מחק פרויקט',
    more: 'עוד',
    upgradeToPro: 'שדרג ל-Pro',
    account: 'חשבון',
    billing: 'חיוב',
    notifications: 'התראות',
    logOut: 'התנתק',
    playground: 'מגרש משחקים',
    history: 'היסטוריה',
    starred: 'מועדפים',
    settings: 'הגדרות',
    models: 'מודלים',
    genesis: "ג'נסיס",
    explorer: 'אקספלורר',
    quantum: 'קוונטום',
    documentation: 'תיעוד',
    introduction: 'מבוא',
    getStarted: 'התחל',
    tutorials: 'מדריכים',
    changelog: 'יומן שינויים',
    general: 'כללי',
    team: 'צוות',
    limits: 'מגבלות',
    designEngineering: 'הנדסת עיצוב',
    salesMarketing: 'מכירות ושיווק',
    travel: 'נסיעות',
    title: 'סביבת עבודה',
    home: 'בית',
    inbox: 'דואר נכנס',
    profile: 'פרופיל',
    restore: 'שחזור פרויקטים',
    removed: 'הפרויקט נמחק',
    toggle: 'הצגת סרגל הצד',
  },
}
type Label = keyof typeof copy.en

const groups = [
  { title: 'playground', icon: () => <SquareTerminalIcon />, items: ['history', 'starred', 'settings'] },
  { title: 'models', icon: () => <BotIcon />, items: ['genesis', 'explorer', 'quantum'] },
  { title: 'documentation', icon: () => <BookOpen />, items: ['introduction', 'getStarted', 'tutorials', 'changelog'] },
  { title: 'settings', icon: () => <Settings2Icon />, items: ['general', 'team', 'billing', 'limits'] },
] as const
const projects = [
  { name: 'designEngineering', icon: () => <FrameIcon /> },
  { name: 'salesMarketing', icon: () => <PieChartIcon /> },
  { name: 'travel', icon: () => <MapIcon /> },
] as const

export default function SidebarRtlExample() {
  let active = $state<Label>('home')
  let mobile = $state(false)
  let collapsed = $state(false)
  let openGroups = $state<string[]>(['playground'])
  let removed = $state<string[]>([])
  let shared = $state<Label | null>(null)
  function choose(item: Label) {
    active = item
    mobile = false
    shared = null
  }
  function toggleGroup(name: string, next: boolean) {
    if (next && !mobile) collapsed = false
    const rest = openGroups.filter(item => item !== name)
    openGroups = next ? [...rest, name] : rest
  }
  let language = $state<keyof typeof copy>('ar')
  const dir = () => (language === 'en' ? 'ltr' : 'rtl')
  const labels = () => copy[language]
  function changeLanguage(event: Event) {
    const value = (event.currentTarget as HTMLSelectElement).value
    if (value === 'ar' || value === 'en' || value === 'he') language = value
  }
  return (
    <DirectionProvider dir={dir()}>
      <div class="grid w-full gap-3" dir={dir()} lang={language}>
        <NativeSelect value={language} aria-label="Preview language" onChange={changeLanguage}>
          <NativeSelectOption value="ar">العربية</NativeSelectOption>
          <NativeSelectOption value="he">עברית</NativeSelectOption>
          <NativeSelectOption value="en">English</NativeSelectOption>
        </NativeSelect>
        <SidebarProvider
          cookieName={false}
          class="min-h-0 overflow-hidden rounded-xl border"
          mobileQuery="(max-width: 30rem)"
          style="--sidebar-width:252px"
          open={!collapsed}
          onOpenChange={value => {
            collapsed = !value
          }}
          openMobile={mobile}
          onOpenMobileChange={value => {
            mobile = value
          }}
        >
          <Sidebar
            position="sticky"
            class="h-[31rem]"
            dir={dir()}
            side={dir() === 'rtl' ? 'right' : 'left'}
            collapsible="icon"
          >
            <SidebarHeader>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg" aria-label={labels().home} onClick={() => choose('home')}>
                    <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground group-data-[collapsible=icon]:size-5">
                      <GalleryVerticalEndIcon class="size-4" />
                    </span>
                    <span class="grid gap-0.5 leading-none group-data-[collapsible=icon]:sr-only">
                      <span class="font-medium">{labels().teamName}</span>
                      <span class="text-xs">{labels().teamPlan}</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>{labels().platform}</SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={labels().inbox}
                      isActive={active === 'inbox'}
                      onClick={() => choose('inbox')}
                    >
                      <InboxIcon />
                      <span class="group-data-[collapsible=icon]:sr-only">{labels().inbox}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>5</SidebarMenuBadge>
                  </SidebarMenuItem>
                  {groups.map(group => (
                    <SidebarMenuItem key={group.title}>
                      <Collapsible
                        open={(!collapsed || mobile) && openGroups.includes(group.title)}
                        onOpenChange={value => toggleGroup(group.title, value)}
                      >
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton class="group/trigger" tooltip={labels()[group.title]}>
                            {group.icon()}
                            <span class="group-data-[collapsible=icon]:sr-only">{labels()[group.title]}</span>
                            <ChevronRightIcon class="ms-auto transition-transform group-aria-expanded/trigger:rotate-90 group-data-[collapsible=icon]:hidden rtl:-scale-x-100" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub>
                            {group.items.map(item => (
                              <SidebarMenuSubItem key={item}>
                                <SidebarMenuSubButton asChild isActive={active === item}>
                                  <button type="button" onClick={() => choose(item)}>
                                    {labels()[item]}
                                  </button>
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
                <SidebarGroupLabel>{labels().projects}</SidebarGroupLabel>
                <SidebarMenu>
                  {projects
                    .filter(project => !removed.includes(project.name))
                    .map(project => (
                      <SidebarMenuItem key={project.name}>
                        <SidebarMenuButton isActive={active === project.name} onClick={() => choose(project.name)}>
                          {project.icon()}
                          <span>{labels()[project.name]}</span>
                        </SidebarMenuButton>
                        <DropdownMenu dir={dir()}>
                          <DropdownMenuTrigger asChild>
                            <SidebarMenuAction showOnHover aria-label={labels().more + ' ' + labels()[project.name]}>
                              <MoreHorizontalIcon />
                            </SidebarMenuAction>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent dir={dir()} side={dir() === 'rtl' ? 'left' : 'right'} align="start">
                            <DropdownMenuItem onSelect={() => choose(project.name)}>
                              <FolderIcon />
                              {labels().viewProject}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() => {
                                choose('shareProject')
                                shared = project.name
                              }}
                            >
                              <ForwardIcon />
                              {labels().shareProject}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => {
                                removed = [...removed, project.name]
                                choose('removed')
                              }}
                            >
                              <Trash2Icon />
                              {labels().deleteProject}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </SidebarMenuItem>
                    ))}
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => choose('projects')}>
                      <MoreHorizontalIcon />
                      {labels().more}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <DropdownMenu dir={dir()}>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuButton size="lg" aria-label={labels().account}>
                        <Avatar class="size-8 rounded-lg group-data-[collapsible=icon]:size-5">
                          <AvatarFallback>CN</AvatarFallback>
                        </Avatar>
                        <span class="grid flex-1 group-data-[collapsible=icon]:sr-only">
                          <span class="font-medium">shadcn</span>
                          <span class="text-xs">m@example.com</span>
                        </span>
                        <ChevronsUpDownIcon class="group-data-[collapsible=icon]:hidden" />
                      </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent dir={dir()} side="top" align="start" class="w-56">
                      <DropdownMenuLabel>{labels().account}</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => choose('upgradeToPro')}>
                        <SparklesIcon />
                        {labels().upgradeToPro}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuItem onSelect={() => choose('profile')}>
                          <BadgeCheckIcon />
                          {labels().profile}
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => choose('billing')}>
                          <CreditCardIcon />
                          {labels().billing}
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => choose('notifications')}>
                          <BellIcon />
                          {labels().notifications}
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => choose('logOut')}>
                        <LogOutIcon />
                        {labels().logOut}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
            <SidebarRail aria-label={labels().toggle} title={labels().toggle} />
          </Sidebar>
          <SidebarInset class="gap-4 p-4">
            <header class="flex min-w-0 items-center gap-2">
              <SidebarTrigger aria-label={labels().toggle} />
              <h2 class="truncate text-sm font-medium" aria-live="polite">
                {labels()[active]}
              </h2>
            </header>
            {shared && (
              <Input
                aria-label={labels().shareProject}
                readOnly
                value={labels()[shared]}
                onFocus={event => event.currentTarget.select()}
              />
            )}
            {active === 'projects' && (
              <ul class="grid gap-2 text-sm">
                {projects
                  .filter(project => !removed.includes(project.name))
                  .map(project => (
                    <li key={project.name}>{labels()[project.name]}</li>
                  ))}
              </ul>
            )}
            {removed.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  removed = []
                }}
              >
                {labels().restore}
              </Button>
            )}
            <div class="flex-1 rounded-lg bg-muted/50" />
          </SidebarInset>
        </SidebarProvider>
      </div>
    </DirectionProvider>
  )
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
