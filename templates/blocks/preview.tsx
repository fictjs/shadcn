import type { FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogPortal, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartPlot, ChartTooltip, ChartTooltipContent, type ChartKind } from '@/components/ui/chart'
import { Checkbox } from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { TimePicker } from '@/components/ui/time-picker'
import {
  CheckIcon, ChevronDownIcon, ChevronRightIcon, CircleAlertIcon,
  CopyIcon, ExampleArrowLeftIcon, ExampleArrowRightIcon2, ExamplePlusIcon,
  ExampleSearchIcon, ExampleShareIcon, ExampleTrashIcon, Loader2Icon,
  MinusIcon, MoreHorizontalIcon, SettingsIcon, ShoppingBagIcon, StarIcon,
} from '@/lib/example-icons'

function Tile(props: { name: string; title: string; children?: FictNode }) {
  return (
    <Card data-preview={props.name} class="mb-4 break-inside-avoid gap-4 shadow-sm">
      <CardHeader><CardTitle class="text-base">{props.title}</CardTitle></CardHeader>
      <CardContent class="grid min-w-0 gap-4 pb-6 text-sm">{props.children}</CardContent>
    </Card>
  )
}

function ResponseForm(props: { children?: FictNode; submit: string; confirmation: string }) {
  const sent = createSignal(false)
  return (
    <form class="grid gap-3" onInput={() => sent(false)} onSubmit={event => { event.preventDefault(); sent(true) }}>
      {props.children}
      <Button type="submit">{props.submit}</Button>
      {sent() && <output class="text-xs text-muted-foreground">{props.confirmation}</output>}
    </form>
  )
}

function Metric(props: { name: string; title: string; summary: string; kind: ChartKind; samples: number[] }) {
  const rows = () => props.samples.map((value, index) => ({ label: 'Day ' + (index + 1), value }))
  return (
    <Tile name={props.name} title={props.title}>
      <strong class="text-2xl tracking-tight tabular-nums">{props.summary}</strong>
      <ChartContainer config={{ value: { label: props.title, color: 'var(--chart-1)' } }} class="border-0 p-0">
        <ChartPlot label={props.title} type={props.kind} data={rows} tooltip height={140} gradient />
      </ChartContainer>
    </Tile>
  )
}

const visits = [
  { month: 'January', visitors: 186 },
  { month: 'February', visitors: 305 },
  { month: 'March', visitors: 237 },
  { month: 'April', visitors: 73 },
  { month: 'May', visitors: 209 },
  { month: 'June', visitors: 214 },
]

function AnalyticsCard() {
  const expanded = createSignal(false)
  return (
    <Card data-preview="AnalyticsCard" size="sm" class="mb-4 break-inside-avoid overflow-hidden pb-0">
      <CardHeader class="flex flex-wrap justify-between gap-2">
        <div>
          <CardTitle>Analytics</CardTitle>
          <CardDescription>418.2K Visitors <Badge>+10%</Badge></CardDescription>
        </div>
        <CardAction>
          <Button variant="outline" size="sm" aria-expanded={expanded()} onClick={() => expanded(!expanded())}>
            {expanded() ? 'Hide Analytics' : 'View Analytics'}
          </Button>
        </CardAction>
      </CardHeader>
      <ChartContainer config={{ visitors: { label: 'Visitors', color: 'var(--chart-1)' } }} class="rounded-none border-0 p-0">
        <ChartPlot type="area" label="Monthly visitors" data={visits} category="month" height={154} curve="linear" gradient />
        <ChartTooltip cursor={false} defaultIndex={2} content={<ChartTooltipContent indicator="line" hideLabel />} />
      </ChartContainer>
      {expanded() && (
        <CardContent class="pb-3">
          <dl class="grid grid-cols-2 gap-2 text-sm tabular-nums">
            {visits.map(row => (
              <div key={row.month} class="flex flex-wrap justify-between gap-1">
                <dt class="text-muted-foreground">{row.month}</dt>
                <dd>{row.visitors}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      )}
    </Card>
  )
}

function EnvironmentVariables() {
  const values = createSignal<string[]>(['PUBLIC_URL'])
  const key = createSignal('')
  function submit(event: SubmitEvent) {
    event.preventDefault()
    const name = key().trim()
    if (name && !values().includes(name)) values([...values(), name])
    key('')
  }
  return (
    <Tile name="EnvironmentVariables" title="Environment variables">
      {values().map(name => (
        <div key={name} class="flex min-w-0 items-center justify-between gap-2">
          <code class="truncate">{name}</code>
          <Button variant="ghost" size="sm" aria-label={'Remove ' + name}
            onClick={() => values(values().filter(value => value !== name))}>Remove</Button>
        </div>
      ))}
      <form onSubmit={submit}>
        <InputGroup>
          <InputGroupInput aria-label="Variable name" placeholder="API_URL" required pattern="[A-Z_][A-Z0-9_]*"
            value={key()} onInput={event => key(event.currentTarget.value.toUpperCase())} />
          <InputGroupAddon align="inline-end"><InputGroupButton type="submit">Add</InputGroupButton></InputGroupAddon>
        </InputGroup>
      </form>
    </Tile>
  )
}

function ActivateAgentDialog() {
  const enabled = createSignal(false)
  return (
    <Tile name="ActivateAgentDialog" title="Review assistant">
      <p class="text-muted-foreground">Try a local example of a confirmation dialog.</p>
      <AlertDialog>
        <AlertDialogTrigger asChild><Button>{enabled() ? 'Deactivate assistant' : 'Activate assistant'}</Button></AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Change assistant status?</AlertDialogTitle>
              <AlertDialogDescription>This only changes the preview on this page.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => enabled(!enabled())}>Confirm</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>
    </Tile>
  )
}

function Profile(props: { title: string; detail: string }) {
  return (
    <div class="flex items-center gap-3">
      <span aria-hidden="true" class="grid size-9 place-items-center rounded-full bg-muted font-medium">{props.title[0]}</span>
      <div><p class="font-medium">{props.title}</p><p class="text-xs text-muted-foreground">{props.detail}</p></div>
    </div>
  )
}

export function PreviewBlock() {
  const running = createSignal(false)
  const liked = createSignal(false)
  const playing = createSignal(false)
  const attachment = createSignal('')
  const rating = createSignal(0)
  const volume = createSignal(60)
  const paid = createSignal(false)
  const invite = createSignal(false)
  const dismissed = createSignal(false)
  const night = createSignal(false)
  const layout = createSignal('Grid')
  return (
    <div data-slot="capture-target" class="columns-1 gap-4 bg-muted p-4 sm:columns-2 lg:columns-3 2xl:columns-4 dark:bg-background">
      <Tile name="StyleOverview" title="Style overview">
        <div class={night() ? 'dark' : ''}>
          <div class="grid grid-cols-5 overflow-hidden rounded-lg border bg-background p-2">
            <div class="aspect-square bg-primary" title="primary" />
            <div class="aspect-square bg-secondary" title="secondary" />
            <div class="aspect-square bg-accent" title="accent" />
            <div class="aspect-square bg-muted" title="muted" />
            <div class="aspect-square bg-destructive" title="destructive" />
          </div>
        </div>
        <Label class="flex items-center justify-between">Dark swatches <Switch checked={night} onCheckedChange={value => night(value)} /></Label>
      </Tile>
      <Tile name="TypographySpecimen" title="Type specimen">
        <p class="text-5xl font-semibold tracking-tighter">Aa 01</p>
        <p class="font-serif text-xl italic">A calm place to think.</p>
        <code class="text-xs text-muted-foreground">0123456789 · 14 / 20</code>
      </Tile>
      <Tile name="UIElements" title="Layout">
        <ButtonGroup>
          {['Grid', 'List', 'Cards'].map(name => (
            <Button key={name} variant={layout() === name ? 'default' : 'outline'} aria-pressed={layout() === name}
              onClick={() => layout(name)}>{name}</Button>
          ))}
        </ButtonGroup>
        <Label class="flex items-center gap-2"><Checkbox defaultChecked /> Show completed</Label>
        <Badge variant="secondary">{layout()} view</Badge>
      </Tile>
      <Tile name="CodespacesCard" title="Development workspace">
        <Profile title="studio / dashboard" detail="2 cores · 8 GB RAM" />
        <Button variant="outline" onClick={() => running(!running())}>{running() ? 'Stop workspace' : 'Start workspace'}</Button>
      </Tile>
      <Tile name="Invoice" title="Invoice 028">
        <div class="flex justify-between"><span>Studio plan</span><span>$48.00</span></div>
        <Separator />
        <div class="flex justify-between font-semibold"><span>Balance</span><span>{paid() ? '$0.00' : '$48.00'}</span></div>
        <Button disabled={paid()} onClick={() => paid(true)}>{paid() ? 'Paid' : 'Mark as paid'}</Button>
      </Tile>
      <Tile name="IconPreviewGrid" title="Icon set">
        <div class="@container">
          <div
            role="group"
            aria-label="Interface symbols"
            class="grid grid-cols-4 place-items-center gap-3 @sm:grid-cols-8 [&>svg]:size-8 [&>svg]:rounded-md [&>svg]:p-2 [&>svg]:ring [&>svg]:ring-border style-sera:[&>svg]:rounded-none"
          >
            <CopyIcon />
            <CircleAlertIcon />
            <ExampleTrashIcon />
            <ExampleShareIcon />
            <ShoppingBagIcon />
            <MoreHorizontalIcon />
            <Loader2Icon />
            <ExamplePlusIcon />
            <MinusIcon />
            <ExampleArrowLeftIcon />
            <ExampleArrowRightIcon2 />
            <CheckIcon />
            <ChevronDownIcon />
            <ChevronRightIcon />
            <ExampleSearchIcon />
            <SettingsIcon />
          </div>
        </div>
      </Tile>
      <Metric name="ObservabilityCard" title="Response time" summary="86 ms" kind="line" samples={[72, 65, 85, 91, 75, 86]} />
      <Tile name="ShippingAddress" title="Shipping address">
        <ResponseForm submit="Save address" confirmation="Preview saved on this page">
          <Label class="grid gap-2">Street <Input name="street" autoComplete="street-address" required /></Label>
          <div class="grid grid-cols-2 gap-2">
            <Label class="grid gap-2">City <Input name="city" autoComplete="address-level2" required /></Label>
            <Label class="grid gap-2">Postal code <Input name="zip" autoComplete="postal-code" required /></Label>
          </div>
        </ResponseForm>
      </Tile>
      <EnvironmentVariables />
      <Metric name="BarChartCard" title="Downloads" summary="1,208" kind="bar" samples={[120, 190, 286, 138, 220, 254]} />
      <Tile name="InviteTeam" title="Invite teammates">
        <ResponseForm submit="Prepare invitation" confirmation="Invitation ready for review">
          <Label class="grid gap-2">Email <Input required type="email" placeholder="teammate@example.org" /></Label>
          <NativeSelect aria-label="Role"><NativeSelectOption>Editor</NativeSelectOption><NativeSelectOption>Viewer</NativeSelectOption></NativeSelect>
        </ResponseForm>
      </Tile>
      <ActivateAgentDialog />
      <Tile name="SkeletonLoading" title="Loading a profile">
        <div class="flex items-center gap-4">
          <Skeleton class="size-10 rounded-full" />
          <div class="grid flex-1 gap-2"><Skeleton class="h-3 w-3/4" /><Skeleton class="h-3 w-full" /></div>
        </div>
      </Tile>
      <Metric name="PieChartCard" title="Storage by project" summary="82 GB" kind="pie" samples={[36, 22, 16, 8]} />
      <Tile name="NoTeamMembers" title="Project group">
        <Empty class="p-5">
          <EmptyHeader>
            <EmptyTitle>{invite() ? 'Invitation ready' : 'No team members'}</EmptyTitle>
            <EmptyDescription>{invite() ? 'You can now add a teammate.' : 'Invite someone to collaborate.'}</EmptyDescription>
          </EmptyHeader>
          <Button size="sm" class="mt-3" onClick={() => invite(!invite())}>{invite() ? 'Cancel' : 'Create invitation'}</Button>
        </Empty>
      </Tile>
      <Tile name="ReportBug" title="Report a bug">
        <ResponseForm submit="Preview report" confirmation="Report prepared locally">
          <Label class="grid gap-2">Issue title <Input required placeholder="What happened?" /></Label>
          <Label class="grid gap-2">Steps to reproduce <Textarea required /></Label>
        </ResponseForm>
      </Tile>
      <Tile name="Contributors" title="Contributors">
        <Profile title="Lina Chen" detail="32 changes" /><Profile title="Alex Moore" detail="15 changes" />
        <Profile title="Rowan Kim" detail="8 changes" />
      </Tile>
      <Tile name="FeedbackForm" title="How did we do?">
        <ButtonGroup>
          {[1, 2, 3, 4, 5].map(n => (
            <Button key={n} size="icon-sm" variant={n <= rating() ? 'default' : 'outline'}
              aria-pressed={rating() === n} aria-label={n + ' stars'} onClick={() => rating(n)}>
              <StarIcon class={n <= rating() ? 'size-4 fill-current' : 'size-4'} />
            </Button>
          ))}
        </ButtonGroup>
        <output>{rating() ? rating() + ' out of 5' : 'Choose a rating'}</output>
      </Tile>
      <Tile name="BookAppointment" title="Book an appointment">
        <ResponseForm submit="Review appointment" confirmation="Time selected">
          <Field><FieldLabel>Day</FieldLabel><DatePicker aria-label="Appointment day" name="day" required /></Field>
          <Label class="grid gap-2">Time <TimePicker name="time" defaultValue="10:00" required /></Label>
        </ResponseForm>
      </Tile>
      <Metric name="SleepReport" title="Sleep report" summary="7 h 35 min" kind="area" samples={[6, 8, 5, 9, 7, 8, 7.58]} />
      <Tile name="GithubProfile" title="GitHub profile">
        <Profile title="Lina Chen" detail="@lina · 23 repositories" />
        <Button variant="outline" aria-pressed={liked()} onClick={() => liked(!liked())}>{liked() ? 'Following' : 'Follow'}</Button>
      </Tile>
      <Tile name="WeeklyFitnessSummary" title="This week">
        {['Move', 'Exercise', 'Stand'].map((name, index) => (
          <div key={name} class="grid gap-2"><span>{name}</span><Progress aria-label={name} value={[82, 70, 54][index]} /></div>
        ))}
      </Tile>
      <Tile name="FileUpload" title="Choose a file">
        <Label class="grid gap-3">File <Input type="file" onChange={event => attachment(event.currentTarget.files?.[0]?.name ?? '')} /></Label>
        <output class="truncate">{attachment() || 'No file selected'}</output>
      </Tile>
      <AnalyticsCard />
      <Tile name="UsageCard" title="Compute credits">
        <ChartContainer class="mx-auto w-40 border-0 p-0" config={{ value: { label: 'Used' } }}>
          <ChartPlot type="radial" height={136} data={[{ label: 'Used', value: 68 }]} label="68% used" />
        </ChartContainer>
        <p class="text-center">680 of 1,000 credits</p>
      </Tile>
      <Tile name="Shortcuts" title="Keyboard shortcuts">
        {['Search', 'Preferences', 'New project'].map((action, i) => (
          <div key={action} class="flex justify-between"><span>{action}</span><Kbd>⌘ {['K', ',', 'N'][i]}</Kbd></div>
        ))}
      </Tile>
      <Tile name="AnomalyAlert" title="Activity alerts">
        {!dismissed() && (
          <Alert variant="destructive">
            <AlertTitle>Unusual traffic</AlertTitle>
            <AlertDescription>Requests rose 34% above the daily average.</AlertDescription>
          </Alert>
        )}
        <Button variant="outline" onClick={() => dismissed(!dismissed())}>{dismissed() ? 'Show alert' : 'Dismiss alert'}</Button>
      </Tile>
      <Tile name="LiveWaveformCard" title="Microphone preview">
        <div class="flex h-20 items-center gap-1" aria-hidden="true">
          {Array.from({ length: 36 }, (_, i) => (
            <div key={i} class={playing() ? 'flex-1 animate-pulse rounded-full bg-primary' : 'flex-1 rounded-full bg-muted'}
              style={{ height: (8 + Math.abs(Math.sin(i * 0.3) * Math.cos(i * 2.7)) * volume()) + '%', animationDelay: i * 36 + 'ms' }} />
          ))}
        </div>
        <Slider aria-label="Preview level" defaultValue={[60]} onValueChange={values => volume(values[0])} />
        <Button variant="outline" onClick={() => playing(!playing())}>{playing() ? 'Pause preview' : 'Start preview'}</Button>
      </Tile>
      <Metric name="Visitors" title="Daily visitors" summary="1,942" kind="line" samples={[907, 1234, 980, 1650, 1390, 1942]} />
      <Tile name="ContributionsActivity" title="Contributions">
        <div class="grid grid-cols-12 gap-1">
          {Array.from({ length: 84 }, (_, i) => (
            <div key={i} class="aspect-square rounded-xs bg-primary" title={'Day ' + (i + 1)}
              style={{ opacity: ((i * 17) % 23 + 1) / 24 }} />
          ))}
        </div>
        <p class="text-muted-foreground">Activity over the past 12 weeks</p>
      </Tile>
      <Tile name="NotFound" title="Page not found">
        <p class="text-5xl font-semibold tracking-tight">404</p>
        <p class="text-muted-foreground">This page may have moved.</p>
        <Button variant="outline" onClick={event => event.currentTarget.closest('[data-slot=capture-target]')?.scrollIntoView()}>Back to top</Button>
      </Tile>
    </div>
  )
}
