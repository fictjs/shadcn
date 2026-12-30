import { useClipboard } from '@fictjs/hooks'
import { onDestroy, onMount } from 'fict'
import { createSignal } from 'fict/advanced'
import { Check, Code, Copy, MoreHorizontal, RotateCcw } from 'lucide'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogPortal, DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Icon } from '@/components/ui/icon'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@/components/ui/native-select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { playgroundModels, playgroundPresets, playgroundSliders } from './playground-01-data'

const modes = ['Complete', 'Insert', 'Edit']
type Parameter = (typeof playgroundSliders)[number]['name']
type Settings = Record<Parameter, number> & { mode: string; model: string; warnings: boolean }
type Preset = { name: string; settings: Settings; prompt: string; instruction: string }
const defaults: Settings = {
  mode: modes[0], model: playgroundModels[0].name, warnings: true,
  temperature: 0.56, 'max-length': 256, 'top-p': 0.9,
}

const starters: Preset[] = playgroundPresets.map((name, index) => ({
  name, prompt: '', instruction: name,
  settings: { ...defaults, mode: 'Edit', temperature: index === 9 ? 0.8 : 0.2 },
}))

// Share only a validated set of controls. Never include the user's input or saved preset names.
function shareLink(settings: Settings) {
  const target = new URL(window.location.href)
  const preview = target.searchParams.get('item') === 'playground-01'
  target.search = preview ? '?item=playground-01&layout=block' : ''
  const options = new URLSearchParams({ mode: settings.mode, model: settings.model, warnings: String(settings.warnings) })
  for (const { name } of playgroundSliders) options.set(name, String(settings[name]))
  target.hash = 'playground:' + options
  return target.href
}

function readSharedSettings() {
  if (!window.location.hash.startsWith('#playground:')) return
  const params = new URLSearchParams(window.location.hash.slice('#playground:'.length))
  const settings = { ...defaults }
  const mode = params.get('mode')
  if (mode && modes.includes(mode)) settings.mode = mode
  const model = playgroundModels.find(choice => choice.name === params.get('model'))
  if (model) settings.model = model.name
  settings.warnings = params.get('warnings') !== 'false'
  for (const { name, min, max } of playgroundSliders) {
    const value = params.get(name)
    const n = Number(value)
    if (value && Number.isFinite(n) && n >= min && n <= max) settings[name] = n
  }
  return settings
}

function Controls(props: { settings: Settings; change: (next: Partial<Settings>) => void }) {
  const model = () => playgroundModels.find(entry => entry.name === props.settings.model)
  return (
    <aside class="grid min-w-0 content-start gap-6" aria-label="Model settings">
      <Label class="grid gap-2">Model
        <NativeSelect class="w-full" value={props.settings.model} onChange={event => props.change({ model: event.currentTarget.value })}>
          {['GPT-3', 'Codex'].map(type => (
            <NativeSelectOptGroup key={type} label={type}>
              {playgroundModels.filter(entry => entry.type === type).map(entry => (
                <NativeSelectOption key={entry.name} value={entry.name}>{entry.name}</NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
      </Label>
      <details class="text-sm text-muted-foreground">
        <summary class="cursor-pointer">About this sample model</summary>
        <p class="mt-2">{model()?.description}</p>
        {model()?.strengths && <p class="mt-2">Strengths · {model()?.strengths}</p>}
      </details>
      {playgroundSliders.map(control => (
        <div key={control.name} class="grid gap-3">
          <div class="flex items-center justify-between gap-2 text-sm font-medium">
            {control.label}
            <span class="rounded-md bg-muted px-2 py-1 text-xs tabular-nums">{props.settings[control.name]}</span>
          </div>
          <Slider aria-label={control.label} min={control.min} max={control.max} step={control.step}
            value={[props.settings[control.name]]} onValueChange={next => props.change({ [control.name]: next[0] })} />
        </div>
      ))}
    </aside>
  )
}

function CopyButton(props: { value: string; label: string }) {
  const clipboard = useClipboard({ copiedDuring: 1600 })
  const failed = createSignal(false)
  async function copy() {
    failed(!await clipboard.copy(props.value))
  }
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant="outline" onClick={copy}>
        <Icon icon={clipboard.copied() ? Check : Copy} size={16} /> {props.label}
      </Button>
      <span role="status" class="text-xs">{failed() ? 'Copy failed. Select the text to copy it.' : clipboard.copied() ? 'Copied' : ''}</span>
    </div>
  )
}

export function Playground01Block() {
  const settings = createSignal<Settings>(defaults)
  const prompt = createSignal('')
  const instruction = createSignal('')
  const presets = createSignal(starters)
  const current = createSignal('')
  const choosing = createSignal(false)
  const modal = createSignal('')
  const message = createSignal('')
  const source = createSignal('')
  const link = createSignal('')
  const opened = () => Boolean(modal())
  const edited = () => settings().mode === 'Edit'
  const customPreset = () => Boolean(current()) && !starters.some(preset => preset.name === current())
  function loadSettings() {
    const saved = readSharedSettings()
    if (saved) {
      change(saved)
      current('')
    }
  }
  onMount(() => {
    if (typeof window === 'undefined') return
    loadSettings()
    window.addEventListener('hashchange', loadSettings)
  })
  onDestroy(() => {
    if (typeof window !== 'undefined') window.removeEventListener('hashchange', loadSettings)
  })
  function change(next: Partial<Settings>) {
    settings({ ...settings(), ...next })
    message('')
    source('')
  }
  function choose(preset: Preset) {
    change(preset.settings)
    prompt(preset.prompt)
    instruction(preset.instruction)
    current(preset.name)
    choosing(false)
  }
  function save(event: SubmitEvent) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget as HTMLFormElement).get('name') ?? '').trim()
    if (!name) return
    if (presets().some(preset => preset.name.toLowerCase() === name.toLowerCase())) {
      message('Choose a different preset name.')
      return
    }
    presets([{ name, settings: settings(), prompt: prompt(), instruction: instruction() }, ...presets()])
    current(name)
    modal('')
  }
  function requestBody() {
    const config = settings()
    return JSON.stringify({
      mode: config.mode.toLowerCase(), model: config.model, prompt: prompt(),
      ...(edited() && { instruction: instruction() }), temperature: config.temperature,
      max_tokens: config['max-length'], top_p: config['top-p'],
    }, null, 2)
  }
  function reset() {
    change(defaults)
    prompt('')
    instruction('')
    current('')
  }
  function submit() {
    if (settings().warnings && (!prompt().trim() || (edited() && !instruction().trim()))) {
      message(edited() ? 'Enter input and an instruction.' : 'Enter a prompt.')
      return
    }
    message('')
    source(requestBody())
  }
  return (
    <main class="mx-auto grid w-full min-w-0 max-w-6xl grid-cols-1 gap-5 p-4 sm:p-8">
      <header class="flex flex-wrap items-center gap-2 border-b pb-4">
        <h1 class="me-auto text-xl font-semibold tracking-tight">Playground</h1>
        <Popover open={choosing} onOpenChange={choosing}>
          <PopoverTrigger asChild>
            <Button variant="outline" class="max-w-full sm:w-60" aria-label="Choose preset">
              <span class="truncate">{current() || 'Load a preset…'}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" class="w-64 p-0">
            <Command>
              <CommandInput placeholder="Search presets" />
              <CommandList>
                <CommandEmpty>No presets found.</CommandEmpty>
                <CommandGroup heading="Presets">
                  {presets().map(preset => (
                    <CommandItem key={preset.name} value={preset.name} data-checked={preset.name === current()}
                      onSelect={() => choose(preset)}><span class="truncate">{preset.name}</span></CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <Button variant="secondary" onClick={() => { message(''); modal('Save preset') }}>Save</Button>
        <Button variant="secondary" onClick={() => modal('View code')}><Icon icon={Code} size={16} /> View code</Button>
        <Button variant="secondary" onClick={() => { link(shareLink(settings())); modal('Share preset') }}>Share</Button>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" aria-label="Preset actions"><Icon icon={MoreHorizontal} size={16} /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onCloseAutoFocus={(event: Event) => { if (opened()) event.preventDefault() }}>
            <DropdownMenuItem onSelect={() => modal('Preferences')}>Preferences</DropdownMenuItem>
            <DropdownMenuItem disabled={!customPreset()} variant="destructive" onSelect={() => modal('Delete preset')}>Delete preset</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <div class="grid min-w-0 grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,1fr)_16rem]">
        <div class="grid min-w-0 grid-cols-1 gap-4">
          <Tabs value={settings().mode} onValueChange={mode => change({ mode })} class="min-w-0 gap-2">
            <TabsList aria-label="Mode" class="max-w-full">
              {modes.map(mode => <TabsTrigger value={mode} key={mode} class="max-sm:px-2">{mode}</TabsTrigger>)}
            </TabsList>
            {modes.map(mode => (
              <TabsContent key={mode} value={mode}>
                <div class="grid gap-4">
                  <Label class="grid gap-2">
                    {mode === 'Edit' ? 'Input' : 'Prompt'}
                    <Textarea class="min-h-56 resize-y sm:min-h-72" value={prompt()}
                      placeholder={mode === 'Complete' ? 'Write a tagline for an ice cream shop' :
                        mode === 'Insert' ? 'We are writing to [insert]. Congratulations!' : 'We is going to the market.'}
                      onInput={event => { prompt(event.currentTarget.value); source(''); message('') }} />
                  </Label>
                  {mode === 'Edit' && (
                    <Label class="grid gap-2">Instruction
                      <Textarea placeholder="Fix the grammar." value={instruction()}
                        onInput={event => { instruction(event.currentTarget.value); source(''); message('') }} />
                    </Label>
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
          <div class="flex flex-wrap items-center gap-2">
            <Button onClick={submit}>Submit</Button>
            <Button variant="secondary" size="icon" aria-label="Reset playground" onClick={reset}><Icon icon={RotateCcw} size={16} /></Button>
            <span class="min-w-0 text-xs text-muted-foreground">Local request preview. No model is connected.</span>
          </div>
          {message() && !opened() && <p role="alert" class="text-sm text-destructive">{message()}</p>}
          {source() && (
            <section aria-label="Request preview" class="grid min-w-0 grid-cols-1 gap-3 rounded-lg border p-4">
              <pre class="max-h-60 overflow-auto text-xs"><code>{source()}</code></pre>
              <CopyButton value={source()} label="Copy request" />
            </section>
          )}
        </div>
        <Controls settings={settings()} change={change} />
      </div>
      <Dialog open={opened} onOpenChange={next => { if (!next) { message(''); modal('') } }}>
        <DialogPortal>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{modal()}</DialogTitle>
              <DialogDescription>
                {modal() === 'Save preset' ? 'Keep the prompt and settings in this tab until you reload.' :
                  modal() === 'Share preset' ? 'Share the model settings without sending your prompt.' :
                  modal() === 'Delete preset' ? 'Remove ' + current() + ' from your saved presets?' :
                  modal() === 'Preferences' ? 'Choose when to show Playground warnings.' : 'Inspect the request body before connecting your own backend.'}
              </DialogDescription>
            </DialogHeader>
            {modal() === 'Save preset' && (
              <form class="grid gap-4" onSubmit={save}>
                <Label class="grid gap-2">Preset name<Input name="name" maxLength={64} required pattern={'.*\\S.*'} /></Label>
                {message() && <p role="alert" class="text-sm text-destructive">{message()}</p>}
                <DialogFooter><Button type="submit">Save preset</Button></DialogFooter>
              </form>
            )}
            {modal() === 'Preferences' && (
              <Label class="flex items-center justify-between gap-2">
                Warn about missing input
                <Switch checked={settings().warnings} onCheckedChange={warnings => change({ warnings })} />
              </Label>
            )}
            {modal() === 'Delete preset' && (
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button variant="destructive" onClick={() => {
                  presets(presets().filter(preset => preset.name !== current()))
                  current('')
                  modal('')
                }}>Delete</Button>
              </DialogFooter>
            )}
            {modal() === 'Share preset' && (
              <div class="grid min-w-0 gap-3">
                <Input aria-label="Link" readOnly value={link()} />
                <CopyButton value={link()} label="Copy link" />
              </div>
            )}
            {modal() === 'View code' && (
              <div class="grid min-w-0 grid-cols-1 gap-3">
                <pre class="max-h-64 overflow-auto rounded-md bg-muted p-4 text-xs"><code>{requestBody()}</code></pre>
                <CopyButton value={requestBody()} label="Copy code" />
              </div>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </main>
  )
}
