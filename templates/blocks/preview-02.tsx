import type { FictNode } from 'fict'
import { createSignal } from 'fict/advanced'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartPlot, type ChartKind } from '@/components/ui/chart'
import { Checkbox } from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Progress } from '@/components/ui/progress'
import { QRCode } from '@/components/ui/qr-code'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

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

function Choices(props: { label: string; options: string[] }) {
  return (
    <Field>
      <FieldLabel>{props.label}</FieldLabel>
      <NativeSelect aria-label={props.label}>
        {props.options.map(option => <NativeSelectOption key={option}>{option}</NativeSelectOption>)}
      </NativeSelect>
    </Field>
  )
}

function Starter(props: { name: string; title: string; description: string; action: string; hint: string }) {
  const open = createSignal(false)
  return (
    <Tile name={props.name} title={props.title}>
      <Empty class="gap-4 p-4">
        <EmptyHeader>
          <EmptyTitle>Get started</EmptyTitle>
          <EmptyDescription>{props.description}</EmptyDescription>
        </EmptyHeader>
        <Button size="sm" variant="outline" aria-expanded={open()} onClick={() => open(!open())}>
          {open() ? 'Go back' : props.action}
        </Button>
        {open() && <p class="text-sm">{props.hint}</p>}
      </Empty>
    </Tile>
  )
}

function Ledger(props: { name: string; title: string; entries: [string, string, string][] }) {
  return (
    <Tile name={props.name} title={props.title}>
      <Accordion type="single" collapsible>
        {props.entries.map(([item, amount, detail]) => (
          <AccordionItem key={item} value={item}>
            <AccordionTrigger class="w-full gap-2 text-start">
              <span>{item}</span><strong class="tabular-nums">{amount}</strong>
            </AccordionTrigger>
            <AccordionContent class="pb-4 text-muted-foreground">{detail}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Tile>
  )
}

function TransferFunds() {
  const accounts = ['Checking', 'Savings', 'Investment']
  const from = createSignal(accounts[0])
  const to = createSignal(accounts[1])
  const amount = createSignal('')
  const preview = createSignal(false)
  return (
    <Tile name="TransferFunds" title="Transfer funds">
      <form class="grid gap-3" onInput={() => preview(false)}
        onSubmit={event => { event.preventDefault(); preview(from() !== to()) }}>
        <NativeSelect aria-label="From account" value={from()} onChange={event => from(event.currentTarget.value)}>
          {accounts.map(account => <NativeSelectOption key={account} value={account}>From {account}</NativeSelectOption>)}
        </NativeSelect>
        <NativeSelect aria-label="To account" value={to()} onChange={event => to(event.currentTarget.value)}>
          {accounts.map(account => <NativeSelectOption key={account} value={account}>To {account}</NativeSelectOption>)}
        </NativeSelect>
        <Input aria-label="Total amount in dollars" type="number" min="0.01" step="0.01" required
          placeholder="$0.00" value={amount()} onInput={event => amount(event.currentTarget.value)} />
        {from() === to() && <p role="alert">Choose two different accounts.</p>}
        <Button type="submit" disabled={from() === to()}>Review transfer</Button>
        {preview() && <output>Preview only · {from()} → {to()} · ${Number(amount()).toFixed(2)}</output>}
      </form>
    </Tile>
  )
}

function NotificationSettings() {
  const topics = ['New releases', 'Upcoming payments', 'Quarterly reports']
  const selected = createSignal([topics[0]])
  function topicChecked(topic: string) { return () => selected().includes(topic) }
  function toggle(item: string) {
    selected(selected().includes(item) ? selected().filter(name => name !== item) : [...selected(), item])
  }
  return (
    <Tile name="NotificationSettings" title="Notifications">
      <ResponseForm submit="Save preferences" confirmation="Preferences updated for this preview.">
        <Label class="flex justify-between">
          Select all
          <Checkbox aria-label="Select all notifications"
            checked={selected().length === topics.length}
            indeterminate={selected().length > 0 && selected().length < topics.length}
            onCheckedChange={value => selected(value === true ? topics : [])} />
        </Label>
        {topics.map(topic => (
          <Label key={topic} class="flex justify-between font-normal">
            {topic}<Switch aria-label={topic} checked={topicChecked(topic)} onCheckedChange={() => toggle(topic)} />
          </Label>
        ))}
      </ResponseForm>
    </Tile>
  )
}

function HomeControls() {
  const locked = createSignal(true)
  const light = createSignal(true)
  const brightness = createSignal(72)
  const shade = createSignal(30)
  return (
    <>
      <Tile name="FrontDoor" title="Front door">
        <Badge variant={locked() ? 'secondary' : 'destructive'}>{locked() ? 'Locked' : 'Unlocked'}</Badge>
        <Button variant="outline" onClick={() => locked(!locked())}>{locked() ? 'Unlock' : 'Lock'} door</Button>
      </Tile>
      <Tile name="KitchenIsland" title="Kitchen island">
        <Label class="flex justify-between">Ambient lights <Switch checked={light} onCheckedChange={value => light(value)} /></Label>
        <Choices label="Scene" options={['Morning sun', 'Reading', 'Night light']} />
        <output>Brightness · {light() ? brightness() : 0}%</output>
        <Slider aria-label="Light brightness" disabled={!light()} defaultValue={[72]} onValueChange={values => brightness(values[0])} />
      </Tile>
      <Tile name="RollerShades" title="Living room">
        <div class="h-32 overflow-hidden rounded-md border bg-sky-100">
          <div class="bg-slate-700" style={{ height: shade() + '%' }} />
        </div>
        <output>Roller shades · {shade()}% closed</output>
        <Slider aria-label="Roller shades" defaultValue={[30]} onValueChange={values => shade(values[0])} />
      </Tile>
    </>
  )
}

function Portfolio() {
  const filter = createSignal('All')
  const catalog = [
    { ticker: 'ALP', name: 'Alpine', group: 'Stocks' },
    { ticker: 'SEA', name: 'All markets', group: 'ETFs' },
    { ticker: 'VUE', name: 'City views', group: 'REITs' },
  ]
  return (
    <>
      <SidebarNav />
      <Tile name="ReleaseCatalog" title="Explore investments">
        <div class="flex flex-wrap gap-1">
          {['All', 'Stocks', 'ETFs', 'REITs'].map(group => (
            <Button key={group} variant={group === filter() ? 'default' : 'outline'} size="sm"
              aria-pressed={group === filter()} onClick={() => filter(group)}>{group}</Button>
          ))}
        </div>
        {catalog.filter(item => filter() === 'All' || item.group === filter()).map(item => (
          <div key={item.ticker} class="flex justify-between"><Badge variant="secondary">{item.ticker}</Badge>{item.name}</div>
        ))}
      </Tile>
    </>
  )
}

function AccountAccess() {
  return (
    <Tile name="AccountAccess" title="Account access">
      <ResponseForm submit="Update email" confirmation="Demo email updated.">
        <Input type="email" aria-label="Email address" placeholder="you@example.com" required />
      </ResponseForm>
    </Tile>
  )
}

function ClaimableBalance() {
  const claimed = createSignal(false)
  return (
    <Tile name="ClaimableBalance" title="Claimable balance">
      <strong class="text-3xl tracking-tight">{claimed() ? '$0.00' : '$384.29'}</strong>
      <Button disabled={claimed()} onClick={() => claimed(true)}>{claimed() ? 'Claim queued (demo)' : 'Claim balance'}</Button>
    </Tile>
  )
}

function ContributionHistory() {
  return (
    <Metric name="ContributionHistory" title="Contribution history" summary="$8,425" kind="bar" samples={[460, 845, 630, 1230, 1010, 1640]} />
  )
}

function DividendIncome() {
  return (
    <Metric name="DividendIncome" title="Q2 dividend income" summary="$1,248.00" kind="area" samples={[20, 60, 40, 80, 50, 120, 110, 140]} />
  )
}

function EmptyDistributeTrack() {
  return (
    <Starter name="EmptyDistributeTrack" title="Distribute track" description="Publish your first track to streaming services."
      action="Create release" hint="Add your master audio and cover art to prepare a release." />
  )
}

function NewMilestone() {
  return (
    <Tile name="NewMilestone" title="Set a new milestone">
      <ResponseForm submit="Create milestone" confirmation="Milestone added to preview.">
        <Input aria-label="Goal name" placeholder="Goal name" required />
        <Input aria-label="Target amount" placeholder="Target amount" type="number" min="1" required />
        <DatePicker />
      </ResponseForm>
    </Tile>
  )
}

function Payments() {
  return (
    <Tile name="Payments" title="Payments">
      <Choices label="Account options" options={['Everyday debit', 'Travel card', 'Savings']} />
      <Label class="flex justify-between">Automatic payments <Switch defaultChecked /></Label>
    </Tile>
  )
}

function PayoutThreshold() {
  const threshold = createSignal(250)
  return (
    <Tile name="PayoutThreshold" title="Payout threshold">
      <ResponseForm submit="Save threshold" confirmation="Preview threshold updated.">
        <output>${threshold()}</output>
        <Slider aria-label="Minimum payout" defaultValue={[250]} max={1000} step={25} onValueChange={values => threshold(values[0])} />
        <Textarea aria-label="Payout notes" placeholder="Notes" />
      </ResponseForm>
    </Tile>
  )
}

function PowerUsage() {
  return (
    <Metric name="PowerUsage" title="Power usage" summary="3.6 kW" kind="line" samples={[3, 2, 1, 3, 2, 4, 5, 2, 3.6]} />
  )
}

function QrConnect() {
  return (
    <Tile name="QrConnect" title="Connect another device">
      <QRCode value="https://fictjs.github.io/shadcn/" class="mx-auto" title="Open the Fict component library" size={168} />
      <p class="text-center text-muted-foreground">Scan to open the component library.</p>
    </Tile>
  )
}

function SavingsTargets() {
  return (
    <Tile name="SavingsTargets" title="Savings targets">
      {['First home', 'Travel fund', 'Solar panels'].map((name, index) => (
        <div key={name} class="grid gap-2">
          <span>{name} · {[42, 65, 88][index]}%</span><Progress aria-label={name} value={[42, 65, 88][index]} />
        </div>
      ))}
    </Tile>
  )
}

function SidebarNav() {
  const section = createSignal('Overview')
  return (
    <Tile name="SidebarNav" title="Workspace">
      <nav class="grid gap-1" aria-label="Portfolio">
        {['Overview', 'Planning', 'Account', 'Support'].map(item => (
          <Button key={item} variant={section() === item ? 'secondary' : 'ghost'}
            aria-current={section() === item ? 'page' : undefined}
            class="justify-start" onClick={() => section(item)}>{item}</Button>
        ))}
      </nav>
    </Tile>
  )
}

export function Preview02Block() {
  const syncing = createSignal(true)
  const reveal = createSignal(false)
  return (
    <div data-slot="capture-target" class="columns-1 gap-4 bg-muted p-4 sm:columns-2 lg:columns-3 2xl:columns-4 dark:bg-background">
      <ContributionHistory />
      <EmptyDistributeTrack />
      <QrConnect />
      <DividendIncome />
      <Tile name="IndexInvesting" title="Dollar-cost averaging">
        <ResponseForm submit="Set schedule" confirmation="Schedule saved in this preview.">
          <Input type="number" min="1" aria-label="Investment in dollars" required placeholder="Amount" />
          <Choices label="Frequency" options={['Monthly', 'Fortnightly', 'Weekly']} />
        </ResponseForm>
      </Tile>
      <Tile name="SyncingState" title="Account sync">
        {syncing() && <Progress aria-label="Sync progress" value={60} />}
        <output>{syncing() ? 'Syncing your accounts…' : 'Sync paused'}</output>
        <Button variant="outline" onClick={() => syncing(!syncing())}>{syncing() ? 'Cancel sync' : 'Resume sync'}</Button>
      </Tile>
      <PayoutThreshold />
      <ClaimableBalance />
      <Tile name="Preferences" title="Preferences">
        <ResponseForm submit="Save defaults" confirmation="Demo preferences saved.">
          <Choices label="Default currency" options={['USD', 'GBP', 'EUR', 'JPY']} />
          <Button variant="outline" type="reset">Reset</Button>
        </ResponseForm>
      </Tile>
      <Metric name="SavingsProgress" title="Savings progress" summary="68% of target" kind="radial" samples={[68]} />
      <HomeControls />
      <SavingsTargets />
      <Ledger name="RecentTransactions" title="Recent transactions" entries={[
        ['Blue Bottle Coffee', '−$5.00', 'Oct 4 · Debit card'], ['Direct deposit', '+$450.00', 'Oct 3 · Transfer'],
        ['Train tickets', '−$62.00', 'Oct 1 · Travel'],
      ]} />
      <Portfolio />
      <Ledger name="Faq" title="Frequently asked questions" entries={[
        ['Where are my statements?', '+', 'Go to Account, then choose Statements.'],
        ['Can I pause transfers?', '+', 'Open your schedule and select Pause.'],
      ]} />
      <Payments />
      <AccountAccess />
      <Tile name="CardOverview" title="Card balance">
        <div class="grid gap-6 rounded-xl bg-primary p-5 text-primary-foreground">
          <strong class="text-2xl">$2,350.04</strong>
          <span class="font-mono">{reveal() ? '0000 0000 0000 1024' : '•••• •••• •••• 1024'}</span>
        </div>
        <Button variant="outline" onClick={() => reveal(!reveal())}>{reveal() ? 'Hide' : 'Reveal'} card number</Button>
      </Tile>
      <TransferFunds />
      <Tile name="CoverArt" title="Cover art">
        <figure class="grid aspect-square place-items-center rounded-md bg-linear-to-br from-violet-800 via-rose-500 to-amber-300 text-white">
          <figcaption class="text-center text-3xl font-semibold tracking-tight">Synthetic<br />Horizons EP</figcaption>
        </figure>
      </Tile>
      <Tile name="LoadingCard" title="Loading account details">
        <Skeleton class="h-28 w-full" /><Skeleton class="h-4 w-2/3" /><Skeleton class="h-4 w-1/2" />
      </Tile>
      <Tile name="ReceivingMethod" title="Payout preferences">
        <ResponseForm submit="Save method" confirmation="Demo method updated.">
          <Choices label="Receiving method" options={['Bank transfer', 'Check', 'Digital wallet']} />
        </ResponseForm>
      </Tile>
      <PowerUsage />
      <Starter name="EmptyConnectBank" title="Connect bank" description="Start receiving payouts."
        action="Set up payouts" hint="Choose a receiving method in Payout preferences." />
      <Ledger name="UpcomingPayments" title="Upcoming payments" entries={[
        ['Netflix', '$17.99', 'Oct 13 · Subscription'], ['Rent', '$950.00', 'Oct 15 · Housing'],
        ['Auto insurance', '$85.00', 'Oct 21 · Insurance'],
      ]} />
      <Metric name="StockPerformance" title="Stock performance" summary="+4.5%" kind="line" samples={[20, 32, 30, 54, 45, 62, 67, 60]} />
      <Starter name="EmptyExploreCatalog" title="Explore catalog" description="Discover assets for your portfolio."
        action="View catalog" hint="Use Explore investments to compare Stocks, ETFs and REITs." />
      <NewMilestone />
      <Tile name="SocialLinks" title="Social links">
        <ResponseForm submit="Save links" confirmation="Demo links saved.">
          <Input type="url" aria-label="Spotify artist URL" placeholder="Spotify artist URL" />
          <Input aria-label="Instagram handle" placeholder="@artist" />
          <Input type="url" aria-label="SoundCloud URL" placeholder="SoundCloud URL" />
        </ResponseForm>
      </Tile>
      <NotificationSettings />
    </div>
  )
}

// The website also composes these cards into its responsive showcase.
export {
  AccountAccess,
  ClaimableBalance,
  ContributionHistory,
  DividendIncome,
  EmptyDistributeTrack,
  NewMilestone,
  NotificationSettings,
  Payments,
  PayoutThreshold,
  PowerUsage,
  QrConnect,
  SavingsTargets,
  SidebarNav,
}
