import { createSignal } from 'fict/advanced'
import {
  AccountAccess, ClaimableBalance, ContributionHistory, DividendIncome, EmptyDistributeTrack,
  NewMilestone, NotificationSettings, Payments, PayoutThreshold, PowerUsage, QrConnect, SavingsTargets, SidebarNav,
} from '@/components/blocks/preview-02'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartPlot } from '@/components/ui/chart'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import MessageScrollerDemo from '@/examples/message-scroller-demo'
import { ArrowRightIcon, ChevronUpIcon, SearchIcon } from '@/lib/example-icons'

// In an auto-sized preview the frame can be several screens tall. Keep the
// modal in the portion visible below the website header, even during resize.
function dialogPosition() {
  let detach: (() => void) | undefined
  return (node: HTMLDivElement | null) => {
    detach?.()
    detach = undefined
    const frame = node?.ownerDocument.defaultView?.frameElement
    const host = frame?.ownerDocument.defaultView
    if (!node || !frame || !host || !frame.hasAttribute('data-fit-content')) return
    const header = frame.ownerDocument.querySelector('.site-header')
    const update = () => {
      const bounds = frame.getBoundingClientRect()
      const top = Math.max(0, (header?.getBoundingClientRect().bottom ?? 0) - bounds.top)
      const bottom = Math.min(bounds.height, host.innerHeight - bounds.top)
      if (bottom <= top) return
      node.style.top = (top + bottom) / 2 + 'px'
      node.style.maxHeight = Math.max(120, bottom - top - 16) + 'px'
    }
    update()
    const resize = new ResizeObserver(update)
    resize.observe(frame)
    host.addEventListener('scroll', update, { passive: true })
    host.addEventListener('resize', update)
    detach = () => {
      resize.disconnect()
      host.removeEventListener('scroll', update)
      host.removeEventListener('resize', update)
    }
  }
}

function UIElements() {
  const position = dialogPosition()
  const result = createSignal('')
  const action = (name: string) => () => result(name)
  return (
    <Card data-preview="UIElements" class="mb-6 break-inside-avoid shadow-sm">
      <CardContent class="grid gap-5">
        <div class="flex flex-wrap gap-2">
          <Button size="sm" onClick={action('Button')}>Button <ArrowRightIcon data-icon="inline-end" /></Button>
          <Button size="sm" onClick={action('Secondary')} variant="secondary">Secondary</Button>
          <Button size="sm" onClick={action('Outline')} variant="outline">Outline</Button>
        </div>
        <div class="grid gap-3">
          <InputGroup>
            <InputGroupInput placeholder="Name" aria-label="Name" />
            <InputGroupAddon align="inline-end"><SearchIcon /></InputGroupAddon>
          </InputGroup>
          <Textarea aria-label="Message" placeholder="Message" class="resize-none" />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Badge>Badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline" class="hidden min-[118.75rem]:inline-flex">Outline</Badge>
          <RadioGroup class="ms-auto flex gap-2" aria-label="Fruit preference" defaultValue="apple">
            <RadioGroupItem value="apple" aria-label="Apple" />
            <RadioGroupItem value="banana" aria-label="Banana" />
          </RadioGroup>
          <Checkbox defaultChecked aria-label="Enable email alerts" />
          <Checkbox class="hidden min-[118.75rem]:flex" aria-label="Enable push alerts" />
          <Switch defaultChecked aria-label="Enable compact notifications" />
        </div>
        <div class="flex flex-wrap justify-between gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="outline">Alert Dialog</Button>
            </AlertDialogTrigger>
            <AlertDialogContent ref={position} class="w-[calc(100%-2rem)] overflow-y-auto" size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>Allow accessory to connect?</AlertDialogTitle>
                <AlertDialogDescription>This preview simulates a USB accessory requesting access.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={action('Access declined')}>Don’t allow</AlertDialogCancel>
                <AlertDialogAction onClick={action('Access allowed')}>Allow</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <ButtonGroup aria-label="Conversation">
            <Button size="sm" variant="outline" onClick={action('Button Group')}>Button Group</Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon-sm" variant="outline" aria-label="Open quick actions"><ChevronUpIcon /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={action('Conversation muted')}>Mute Conversation</DropdownMenuItem>
                  <DropdownMenuItem onSelect={action('Marked as read')}>Mark as Read</DropdownMenuItem>
                  <DropdownMenuItem onSelect={action('User blocked')}>Block User</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={action('Conversation deleted')}>Delete Conversation</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
        </div>
        {result() && <output class="text-xs text-muted-foreground">Preview · {result()}</output>}
      </CardContent>
    </Card>
  )
}

const visitors = [316, 391, 364, 245, 358, 391, 418.2].map((value, index) => ({
  label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]!, value,
}))

function AnalyticsCard() {
  const expanded = createSignal(false)
  return (
    <Card data-preview="AnalyticsCard" size="sm" class="mb-6 break-inside-avoid shadow-sm">
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
        <CardDescription>418.2K visitors <Badge>+10%</Badge></CardDescription>
      </CardHeader>
      <CardContent class="grid gap-3">
        <ChartContainer config={{ value: { label: 'Visitors (thousands)', color: 'var(--chart-1)' } }} class="border-0 p-0">
          <ChartPlot type="area" label="Visitors this week" data={visitors} tooltip gradient height={120} />
        </ChartContainer>
        <Button aria-expanded={expanded()} variant="outline" size="sm" onClick={() => expanded(!expanded())}>
          {expanded() ? 'Hide Analytics' : 'View Analytics'}
        </Button>
        {expanded() && <dl class="grid gap-1 text-sm tabular-nums">
          {visitors.map(day => (
            <div class="flex justify-between" key={day.label}><dt>{day.label}</dt><dd>{day.value}K</dd></div>
          ))}
        </dl>}
      </CardContent>
    </Card>
  )
}

function SkeletonRail() {
  return (
    <div class="hidden gap-6 min-[137.5rem]:grid" aria-hidden="true">
      {[5, 3, 6, 4].map(lines => (
        <Card class="gap-3 px-6" key={lines}>
          <Skeleton class="mb-2 h-5 w-2/3" />
          {Array.from({ length: lines }, (_, i) => <Skeleton key={i} class="h-9 w-full last:w-4/5" />)}
        </Card>
      ))}
    </div>
  )
}

export default function HomeCards() {
  return (
    <div data-slot="home-cards" class="grid items-start gap-8 bg-muted/50 p-3 sm:p-6 min-[137.5rem]:grid-cols-[1fr_116rem_1fr] dark:bg-background">
      <SkeletonRail />
      <div data-slot="demo" class="min-w-0 columns-1 gap-6 md:columns-2 lg:columns-3 min-[87.5rem]:columns-4 min-[118.75rem]:columns-5">
        <UIElements />
        <SidebarNav />
        <SavingsTargets />
        <ContributionHistory />
        <ClaimableBalance />
        <DividendIncome />
        <NewMilestone />
        <PayoutThreshold />
        <AccountAccess />
        <QrConnect />
        <div class="mb-6 break-inside-avoid" data-preview="MessageScrollerDemo"><MessageScrollerDemo /></div>
        <Payments />
        <EmptyDistributeTrack />
        <AnalyticsCard />
        <NotificationSettings />
        <PowerUsage />
      </div>
      <SkeletonRail />
    </div>
  )
}
