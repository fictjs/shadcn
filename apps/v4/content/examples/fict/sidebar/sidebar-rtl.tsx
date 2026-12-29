import { $state } from 'fict'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DirectionProvider } from '@/components/ui/direction'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

const copy = {
  ar: { title: 'مساحة العمل', home: 'الرئيسية', inbox: 'البريد', profile: 'الملف الشخصي', account: 'الحساب' },
  he: { title: 'סביבת עבודה', home: 'בית', inbox: 'דואר נכנס', profile: 'פרופיל', account: 'חשבון' },
  en: { title: 'Workspace', home: 'Home', inbox: 'Inbox', profile: 'Profile', account: 'Account' },
}

export default function SidebarRtlExample() {
  let active = $state('home')
  let mobile = $state(false)
  function choose(page: string) {
    active = page
    mobile = false
  }
  let language = $state<keyof typeof copy>('ar')
  const dir = () => language === 'en' ? 'ltr' : 'rtl'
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
        <SidebarProvider class="min-h-0 overflow-hidden rounded-xl border" cookieName={false} openMobile={mobile} onOpenMobileChange={value => { mobile = value }}>
          <Sidebar position="sticky" class="h-80" dir={dir()} side={dir() === 'rtl' ? 'right' : 'left'} collapsible="icon">
            <SidebarHeader>
              <strong class="px-2 py-3">{labels().title}</strong>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>{labels().title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton tooltip={labels().home} isActive={active === 'home'} onClick={() => choose('home')}>
                        <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 10l9-7 9 7v10H3z" /></svg>
                        <span class="group-data-[collapsible=icon]:sr-only">{labels().home}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton tooltip={labels().inbox} isActive={active === 'inbox'} onClick={() => choose('inbox')}>
                        <svg aria-hidden="true" class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 5h18v14H3z M3 6l9 7 9-7" /></svg>
                        <span class="group-data-[collapsible=icon]:sr-only">{labels().inbox}</span>
                      </SidebarMenuButton>
                      <SidebarMenuBadge>5</SidebarMenuBadge>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <SidebarMenu>
                <SidebarMenuItem>
                  <DropdownMenu dir={dir()}>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuButton aria-label={labels().account}>
                        <Avatar class="size-6"><AvatarFallback>LL</AvatarFallback></Avatar>
                        <span>{labels().account}</span>
                      </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent side="top" align="start" dir={dir()}>
                      <DropdownMenuItem onSelect={() => choose('profile')}>{labels().profile}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset class="min-h-80">
            <header class="flex min-h-12 items-center gap-3 border-b px-3">
              <SidebarTrigger />
              <span class="truncate text-sm font-medium" aria-live="polite">{active === 'home' ? labels().home : active === 'inbox' ? labels().inbox : labels().profile}</span>
            </header>
            <div class="m-3 flex-1 rounded-lg bg-muted/40" />
          </SidebarInset>
        </SidebarProvider>
      </div>
    </DirectionProvider>
  )
}
