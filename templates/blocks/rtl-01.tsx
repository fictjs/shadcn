import { createSignal } from 'fict/advanced'
import {
  Archive, ArrowLeft, ArrowRight, ArrowUp, Check, ChevronDown, CircleAlert, Clock,
  Command as CommandIcon, Globe, Info, Mic, Minus, MoreHorizontal, Paperclip, Plus, Search, Star,
} from 'lucide'
import { Avatar, AvatarFallback, AvatarGroup } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { DirectionProvider } from '@/components/ui/direction'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
} from '@/components/ui/empty'
import {
  Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend,
  FieldSeparator, FieldSet, FieldTitle,
} from '@/components/ui/field'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import {
  InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea,
} from '@/components/ui/input-group'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { rtlLabels } from './rtl-01-data'

type Language = keyof typeof rtlLabels
type Section = { text: (typeof rtlLabels)[Language] }
function number(locale: string, value: number) {
  return new Intl.NumberFormat(locale, { useGrouping: false }).format(value)
}

function BillingForm(props: Section) {
  const t = () => props.text.payment
  const done = createSignal(false)
  const group = (n: number) => number(t().locale, n)
  return (
    <form data-example="field-demo" onSubmit={event => { event.preventDefault(); done(true) }} onReset={() => done(false)}>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>{t().paymentMethod}</FieldLegend>
          <FieldDescription>{props.text.sample}</FieldDescription>
          <FieldLabel class="grid gap-2">{t().nameOnCard}
            <Input readOnly value={t().namePlaceholder} autoComplete="off" />
          </FieldLabel>
          <FieldLabel class="grid gap-2">{t().cardNumber}
            <Input readOnly dir="ltr" value={[1234, 5678, 9012, 3456].map(group).join(' ')} autoComplete="off" />
          </FieldLabel>
          <FieldDescription>{t().cardDescription}</FieldDescription>
          <div class="grid grid-cols-3 gap-2">
            <FieldLabel class="grid min-w-0 gap-2">{t().month}
              <NativeSelect aria-label={t().month} class="w-full">
                {Array.from({ length: 12 }, (_, index) => (
                  <NativeSelectOption key={index} value={index + 1}>{group(index + 1)}</NativeSelectOption>
                ))}
              </NativeSelect>
            </FieldLabel>
            <FieldLabel class="grid min-w-0 gap-2">{t().year}
              <NativeSelect aria-label={t().year} class="w-full">
                {[2027, 2028, 2029, 2030].map(year => <NativeSelectOption key={year} value={year}>{group(year)}</NativeSelectOption>)}
              </NativeSelect>
            </FieldLabel>
            <FieldLabel class="grid min-w-0 gap-2">{t().cvv}<Input readOnly value={group(123)} /></FieldLabel>
          </div>
        </FieldSet>
        <FieldSeparator />
        <FieldSet>
          <FieldLegend>{t().billingAddress}</FieldLegend>
          <FieldDescription>{t().billingDescription}</FieldDescription>
          <FieldLabel><Checkbox defaultChecked aria-label={t().sameAsShipping} /> {t().sameAsShipping}</FieldLabel>
        </FieldSet>
        <FieldLabel class="grid gap-2">{t().comments}<Textarea placeholder={t().commentsPlaceholder} /></FieldLabel>
        <div class="flex flex-wrap items-center gap-2">
          <Button type="submit">{t().submit}</Button>
          <Button type="reset" variant="outline">{t().cancel}</Button>
          {done() && <output>{props.text.ready}</output>}
        </div>
      </FieldGroup>
    </form>
  )
}

function Appearance(props: Section) {
  const t = () => props.text.appearance
  const count = createSignal(4)
  return (
    <FieldGroup data-example="appearance-settings">
      <FieldSeparator>{props.text.appearanceTitle}</FieldSeparator>
      <FieldSet>
        <FieldLegend>{t().computeEnvironment}</FieldLegend>
        <FieldDescription>{t().computeDescription}</FieldDescription>
        <RadioGroup dir="rtl" aria-label={t().computeEnvironment} defaultValue="cluster">
          <FieldLabel class="items-start rounded-lg border p-3">
            <RadioGroupItem value="cluster" aria-label={t().kubernetes} />
            <FieldContent><FieldTitle>{t().kubernetes}</FieldTitle><FieldDescription>{t().kubernetesDescription}</FieldDescription></FieldContent>
          </FieldLabel>
          <FieldLabel class="items-start rounded-lg border p-3">
            <RadioGroupItem value="vm" aria-label={t().virtualMachine} disabled />
            <FieldContent><FieldTitle>{t().virtualMachine}</FieldTitle><FieldDescription>{t().vmDescription}</FieldDescription></FieldContent>
          </FieldLabel>
        </RadioGroup>
      </FieldSet>
      <Field>
        <FieldTitle>{t().numberOfGpus}</FieldTitle>
        <FieldDescription>{t().gpuDescription}</FieldDescription>
        <ButtonGroup aria-label={t().numberOfGpus}>
          <Button variant="outline" size="icon" aria-label={t().decrement} disabled={count() <= 1} onClick={() => count(count() - 1)}>
            <Icon icon={Minus} size={16} />
          </Button>
          <ButtonGroupText><output aria-label={t().numberOfGpus}>{number(props.text.payment.locale, count())}</output></ButtonGroupText>
          <Button variant="outline" size="icon" aria-label={t().increment} disabled={count() >= 8} onClick={() => count(count() + 1)}>
            <Icon icon={Plus} size={16} />
          </Button>
        </ButtonGroup>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>{t().wallpaperTinting}</FieldTitle>
          <FieldDescription>{t().wallpaperDescription}</FieldDescription>
        </FieldContent>
        <Switch aria-label={t().wallpaperTinting} defaultChecked />
      </Field>
    </FieldGroup>
  )
}

function PriceAndAccount(props: Section) {
  const favorite = createSignal(false)
  const verified = createSignal(false)
  const t = () => props.text.price
  const account = () => props.text.account
  return (
    <div class="grid min-w-0 gap-6">
      <InputGroup data-example="input-group-button" class="rounded-full">
        <InputGroupInput aria-label={t().inputLabel} inputMode="decimal" />
        <InputGroupAddon>
          <Popover>
            <PopoverTrigger asChild>
              <InputGroupButton size="icon-xs" aria-label={t().info}><Icon icon={Info} size={16} /></InputGroupButton>
            </PopoverTrigger>
            <PopoverContent dir="rtl" class="grid max-w-[calc(100vw-2rem)] gap-2 text-sm">
              <strong>{t().priceInfo}</strong><p>{t().priceDescription}</p>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupText>{t().currency}</InputGroupText>
          <InputGroupButton size="icon-xs" aria-label={t().favorite} aria-pressed={favorite()} onClick={() => favorite(!favorite())}>
            <Icon icon={Star} class={favorite() ? 'size-4 fill-current' : 'size-4'} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <ItemGroup data-example="item-demo">
        <Item variant="outline" class="flex-wrap">
          <ItemContent>
            <ItemTitle>{account().twoFactor}</ItemTitle>
            <ItemDescription>{account().twoFactorDescription}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="sm" aria-pressed={verified()} onClick={() => verified(!verified())}>
              {verified() && <Icon icon={Check} size={16} />}{account().enable}
            </Button>
          </ItemActions>
        </Item>
        {verified() && <Item><ItemContent><ItemTitle>{account().verified}</ItemTitle></ItemContent></Item>}
      </ItemGroup>
      <Appearance text={props.text} />
    </div>
  )
}

function Examples(props: Section) {
  const invited = createSignal(false)
  const attachment = createSignal(false)
  const voice = createSignal(false)
  const mode = createSignal<'auto' | 'agent' | 'manual'>('auto')
  const prompt = createSignal('')
  const sent = createSignal('')
  const file = createSignal(false)
  const values = createSignal([200, 800])
  const budget = () => props.text.budget
  const team = () => props.text.group
  const message = () => props.text.voice
  const search = () => props.text.search
  return (
    <div class="grid min-w-0 content-start gap-6">
      <Empty data-example="empty-avatar-group" class="border px-3">
        <EmptyHeader>
          <EmptyMedia>
            <AvatarGroup>
              {['SL', 'AB', 'HN'].map(name => <Avatar key={name}><AvatarFallback>{name}</AvatarFallback></Avatar>)}
            </AvatarGroup>
          </EmptyMedia>
          <EmptyTitle>{team().title}</EmptyTitle>
          <EmptyDescription>{team().description}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" onClick={() => invited(!invited())}>{team().invite}</Button>
          {invited() && <Input type="email" aria-label={team().invite} placeholder="name@example.com" dir="ltr" />}
        </EmptyContent>
      </Empty>
      <div data-example="spinner-badge" class="flex flex-wrap gap-2">
        <Badge><Spinner size="sm" aria-hidden="true" />{props.text.badges.syncing}</Badge>
        <Badge variant="secondary"><Spinner size="sm" aria-hidden="true" />{props.text.badges.updating}</Badge>
        <Badge variant="outline"><Spinner size="sm" aria-hidden="true" />{props.text.badges.loading}</Badge>
      </div>
      <ButtonGroup data-example="button-group-input-group" class="w-full">
        <Button variant="outline" size="icon" aria-label={message().add} aria-expanded={attachment()} onClick={() => attachment(!attachment())}>
          <Icon icon={Plus} size={16} />
        </Button>
        <InputGroup>
          <InputGroupInput placeholder={voice() ? message().voicePlaceholder : message().messagePlaceholder} />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs" aria-label={message().voiceMode} aria-pressed={voice()} onClick={() => voice(!voice())}>
              <Icon icon={Mic} size={16} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </ButtonGroup>
      {attachment() && <Input aria-label={props.text.prompt.attachFile} type="file" />}
      <Field data-example="field-slider">
        <FieldTitle>{budget().title}</FieldTitle>
        <FieldDescription>
          {budget().description} ({budget().currency} {number(budget().locale, values()[0])} – {number(budget().locale, values()[1])})
        </FieldDescription>
        <Slider dir="rtl" aria-label={budget().ariaLabel} value={values()} onValueChange={next => values(next)} min={0} max={1000} step={10} />
      </Field>
      <div class="grid gap-4" data-example="input-group-demo">
        <InputGroup>
          <InputGroupInput type="search" placeholder={search().search} aria-label={search().search} />
          <InputGroupAddon><Icon icon={Search} size={16} /></InputGroupAddon>
          <InputGroupAddon align="inline-end">{search().results}</InputGroupAddon>
        </InputGroup>
        <InputGroup dir="ltr">
          <InputGroupInput placeholder={search().example} />
          <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <Popover>
              <PopoverTrigger asChild>
                <InputGroupButton size="icon-xs" aria-label={props.text.price.info}><Icon icon={Info} size={16} /></InputGroupButton>
              </PopoverTrigger>
              <PopoverContent dir="rtl">{search().tooltipContent}</PopoverContent>
            </Popover>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupTextarea value={prompt()} placeholder={search().askSearchChat} aria-label={search().askSearchChat}
            onInput={event => prompt(event.currentTarget.value)} />
          <InputGroupAddon align="block-end" class="flex-wrap">
            <InputGroupButton size="icon-xs" variant="outline" aria-label={search().add} aria-expanded={file()}
              onClick={() => file(!file())}><Icon icon={Plus} size={16} /></InputGroupButton>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <InputGroupButton>{search()[mode()]}<Icon icon={ChevronDown} size={16} /></InputGroupButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" dir="rtl">
                {(['auto', 'agent', 'manual'] as const).map(key => (
                  <DropdownMenuItem key={key} onSelect={() => mode(key)}>{search()[key]}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <InputGroupText class="ms-auto">{search().used}</InputGroupText>
            <InputGroupButton size="icon-xs" variant="default" aria-label={search().send} aria-disabled={!prompt().trim()} class="aria-disabled:opacity-50"
              onClick={() => { if (prompt().trim()) { sent(prompt().trim()); prompt('') } }}>
              <Icon icon={ArrowUp} size={16} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {file() && <Input type="file" aria-label={props.text.prompt.attachFile} />}
        {sent() && <output class="text-sm wrap-anywhere">{sent()}</output>}
        <InputGroup>
          <InputGroupInput placeholder="shadcn" aria-label="shadcn" />
          <InputGroupAddon align="inline-end">
            <Icon icon={Check} class="size-4 rounded-full bg-primary p-0.5 text-primary-foreground" />
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}

const pages = [
  'meetingNotes', 'projectDashboard', 'ideasBrainstorming', 'calendarEvents', 'documentation',
  'goalsObjectives', 'budgetPlanning', 'teamDirectory', 'technicalSpecs', 'analyticsReport',
] as const

const users = ['shadcn', 'maxleiter', 'evilrabbit'] as const
type Mention = (typeof pages)[number] | (typeof users)[number]

function Prompt(props: Section) {
  const t = () => props.text.prompt
  const selecting = createSignal(false)
  const draft = createSignal('')
  const context = createSignal<Mention[]>([])
  const label = (key: Mention | 'allSources' | 'appsIntegrations' | 'webSearch') =>
    Object.hasOwn(t(), key) ? t()[key as keyof ReturnType<typeof t>] : key
  const toggle = (key: Mention) => {
    context(context().includes(key) ? context().filter(item => item !== key) : [...context(), key])
    selecting(false)
  }
  const attach = createSignal(false)
  const source = createSignal<'allSources' | 'appsIntegrations' | 'webSearch' | (typeof users)[number]>('allSources')
  const sourcing = createSignal(false)
  const result = createSignal('')
  function save() {
    if (!draft().trim()) return
    result(draft().trim())
    draft('')
  }
  return (
    <div class="grid min-w-0 gap-2" data-example="notion-prompt-form">
      <InputGroup>
        <InputGroupTextarea value={draft()} aria-label={t().prompt} placeholder={t().placeholder}
          onInput={event => draft(event.currentTarget.value)} />
        <InputGroupAddon align="block-start">
          <Popover open={selecting} onOpenChange={selecting}>
            <PopoverTrigger asChild>
              <InputGroupButton aria-label={t().addContext} title={t().mentionTooltip} class="min-w-0 max-w-full">
                <Icon icon={Plus} size={16} />
                <span class="truncate">{context().length ? context().map(label).join(' · ') : t().addContext}</span>
              </InputGroupButton>
            </PopoverTrigger>
            <PopoverContent dir="rtl" align="start" class="w-64 p-0">
              <Command>
                <CommandInput placeholder={t().searchPages} />
                <CommandList>
                  <CommandEmpty>{t().noPagesFound}</CommandEmpty>
                  <CommandGroup heading={t().pages}>
                    {pages.map(page => (
                      <CommandItem key={page} value={page} textValue={t()[page]} data-checked={context().includes(page)}
                        onSelect={() => toggle(page)}>
                        {t()[page]}{context().includes(page) && <Icon icon={Check} size={16} />}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandGroup heading={t().users}>
                    {users.map(user => (
                      <CommandItem key={user} value={user} onSelect={() => toggle(user)}>
                        <bdi>{user}</bdi>{context().includes(user) && <Icon icon={Check} size={16} />}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
        <InputGroupAddon align="block-end" class="flex-wrap">
          <InputGroupButton size="icon-sm" aria-label={t().attachFile} aria-expanded={attach()} onClick={() => attach(!attach())}>
            <Icon icon={Paperclip} size={16} />
          </InputGroupButton>
          <NativeSelect aria-label={t().selectAgentMode} title={t().selectModel} size="sm">
            <NativeSelectOption value="auto">{t().auto}</NativeSelectOption>
            <NativeSelectOption value="agent">{t().agentMode} ({t().beta})</NativeSelectOption>
            <NativeSelectOption value="plan">{t().planMode}</NativeSelectOption>
          </NativeSelect>
          <Popover open={sourcing} onOpenChange={sourcing}>
            <PopoverTrigger asChild>
              <InputGroupButton size="icon-sm" aria-label={t().allSources}
                title={label(source())}>
                <Icon icon={Globe} size={16} />
              </InputGroupButton>
            </PopoverTrigger>
            <PopoverContent dir="rtl" align="start" class="w-64 p-0">
              <Command>
                <CommandInput placeholder={t().findKnowledge} />
                <CommandList>
                  <CommandEmpty>{t().noKnowledgeFound}</CommandEmpty>
                  <CommandGroup heading={t().allSourcesAccess}>
                    {(['allSources', 'appsIntegrations', 'webSearch', ...users] as const).map(key => (
                      <CommandItem key={key} value={key} textValue={label(key)}
                        onSelect={() => { source(key); sourcing(false) }}>
                        {key in t() ? label(key) : <><bdi>{key}</bdi> · {t().workspace}</>}
                        {source() === key && <Icon icon={Check} size={16} />}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
              <p class="p-3 text-xs text-muted-foreground">{t().searchSourcesNote}</p>
            </PopoverContent>
          </Popover>
          <InputGroupButton class="ms-auto aria-disabled:opacity-50" size="icon-sm" variant="default" aria-label={t().send}
            aria-disabled={!draft().trim()} onClick={save}><Icon icon={ArrowUp} size={16} /></InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {attach() && <Input type="file" aria-label={t().attachFile} />}
      <output class="text-sm wrap-anywhere">{result()}</output>
    </div>
  )
}

function Actions(props: Section) {
  const t = () => props.text.actions
  const index = createSignal(1)
  const selected = createSignal<keyof Section['text']['actions'] | 'agentTasks' | { task: string } | null>(null)
  const selectedLabel = () => {
    const value = selected()
    if (!value) return ''
    if (typeof value === 'object') return value.task
    return value === 'agentTasks' ? props.text.copilot.agentTasks : t()[value]
  }
  const draft = createSignal('')
  const progressing = createSignal(true)
  const copilot = () => props.text.copilot
  const source = () => props.text.referral
  return (
    <div class="order-first grid min-w-0 content-start gap-6 lg:hidden xl:order-last xl:grid">
      <Prompt text={props.text} />
      <div data-example="button-group-demo" class="grid min-w-0 gap-2">
        <ButtonGroup aria-label={t().moreOptions} class="max-w-full">
          <Button size="icon-sm" variant="outline" aria-label={t().goBack} onClick={() => selected(null)}>
            <Icon icon={ArrowRight} size={16} />
          </Button>
          {([
            { key: 'archive', icon: Archive }, { key: 'report', icon: CircleAlert }, { key: 'snooze', icon: Clock },
          ] as const).map(action => (
            <Button key={action.key} size="icon-sm" variant="outline" aria-label={t()[action.key]} onClick={() => selected(action.key)}>
              <Icon icon={action.icon} size={16} />
            </Button>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon-sm" variant="outline" aria-label={t().moreOptions}><Icon icon={MoreHorizontal} size={16} /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent dir="rtl">
              {(['markAsRead', 'addToCalendar', 'addToList'] as const).map(key => (
                <DropdownMenuItem key={key} onSelect={() => selected(key)}>{t()[key]}</DropdownMenuItem>
              ))}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>{t().labelAs}</DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent dir="rtl">
                    {(['personal', 'work', 'other'] as const).map(key => (
                      <DropdownMenuItem key={key} onSelect={() => selected(key)}>{t()[key]}</DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => selected('trash')}>{t().trash}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
        <output class="text-sm wrap-anywhere">{selectedLabel()}</output>
      </div>
      <FieldLabel data-example="field-checkbox">
        <Checkbox aria-label={props.text.consent.terms} /> {props.text.consent.terms}
      </FieldLabel>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <ButtonGroup data-example="button-group-nested">
          <Button size="icon-sm" variant="outline" aria-label={props.text.navigation.previous} disabled={index() <= 1}
            onClick={() => index(index() - 1)}><Icon icon={ArrowRight} size={16} /></Button>
          <ButtonGroupText>{number(props.text.navigation.locale, index())}</ButtonGroupText>
          <Button size="icon-sm" variant="outline" aria-label={props.text.navigation.next} disabled={index() >= 9}
            onClick={() => index(index() + 1)}><Icon icon={ArrowLeft} size={16} /></Button>
        </ButtonGroup>
        <ButtonGroup data-example="button-group-popover">
          <Button variant="outline" size="sm" onClick={() => selected('agentTasks')}>
            <Icon icon={CommandIcon} size={16} />{copilot().copilot}
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon-sm" aria-label={copilot().openPopover}><Icon icon={ChevronDown} size={16} /></Button>
            </PopoverTrigger>
            <PopoverContent dir="rtl" class="grid max-w-[calc(100vw-2rem)] gap-3">
              <FieldLabel class="grid gap-2">
                {copilot().agentTasks}
                <Textarea value={draft()} placeholder={copilot().placeholder} onInput={event => draft(event.currentTarget.value)} />
              </FieldLabel>
              <FieldDescription>{copilot().description}</FieldDescription>
              <Button size="sm" class="h-auto whitespace-normal" disabled={!draft().trim()} onClick={() => { selected({ task: draft() }); draft('') }}>{copilot().startTask}</Button>
            </PopoverContent>
          </Popover>
        </ButtonGroup>
      </div>
      <FieldSet data-example="field-hear">
        <FieldLegend>{source().legend}</FieldLegend>
        <FieldDescription>{source().description}</FieldDescription>
        <RadioGroup dir="rtl" aria-label={source().legend} defaultValue="socialMedia">
          {(['socialMedia', 'searchEngine', 'referral', 'other'] as const).map(key => (
            <FieldLabel key={key}>
              <RadioGroupItem value={key} aria-label={source()[key]} />{source()[key]}
            </FieldLabel>
          ))}
        </RadioGroup>
      </FieldSet>
      <Empty data-example="spinner-empty" class="border px-3">
        <EmptyHeader>
          <EmptyMedia>{progressing() ? <Spinner aria-label={props.text.badges.loading} /> : <Icon icon={Check} />}</EmptyMedia>
          <EmptyTitle>{progressing() ? props.text.progress.title : props.text.ready}</EmptyTitle>
          {progressing() && <EmptyDescription>{props.text.progress.description}</EmptyDescription>}
        </EmptyHeader>
        {progressing() && <Button variant="outline" size="sm" onClick={() => progressing(false)}>{props.text.progress.cancel}</Button>}
      </Empty>
    </div>
  )
}

export function RTL01Block() {
  const language = createSignal<Language>('ar')
  const text = () => rtlLabels[language()]
  return (
    <DirectionProvider direction="rtl" locale={text().payment.locale}>
      <main class="mx-auto grid min-w-0 max-w-screen-2xl grid-cols-1 gap-6 p-4 text-start sm:p-8" dir="rtl"
        lang={language()} data-lang={language()} data-slot="rtl-components">
        <NativeSelect value={language()} aria-label="Preview language"
          onChange={event => language(event.currentTarget.value === 'he' ? 'he' : 'ar')}>
          <NativeSelectOption value="ar">العربية</NativeSelectOption>
          <NativeSelectOption value="he">עברית</NativeSelectOption>
        </NativeSelect>
        <div class="grid min-w-0 grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-6 2xl:gap-8 [&>*]:min-w-0">
          <BillingForm text={text()} />
          <Examples text={text()} />
          <PriceAndAccount text={text()} />
          <Actions text={text()} />
        </div>
      </main>
    </DirectionProvider>
  )
}
