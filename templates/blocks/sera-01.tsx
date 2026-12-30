import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChartContainer, ChartPlot } from '@/components/ui/chart'
import { Empty, EmptyAction, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { ArrowRightIcon } from '@/lib/example-icons'

const covers = [
  { name: 'Headland', sky: '#d5d6bf', hills: '#566953', land: '#283b36', sun: '#fff1bf' },
  { name: 'Solstice', sky: '#e4ad86', hills: '#a24b31', land: '#642a21', sun: '#f9d486' },
  { name: 'Soundings', sky: '#bbcdd2', hills: '#527e91', land: '#213d54', sun: '#f5efe6' },
  { name: 'Dunes', sky: '#f5d08b', hills: '#bb7242', land: '#51332e', sun: '#fff4de' },
  { name: 'Low light', sky: '#c5b8bf', hills: '#7a6076', land: '#452747', sun: '#efc5b2' },
  { name: 'Frost', sky: '#eee7dc', hills: '#abb7b6', land: '#3b5357', sun: '#d57252' },
]

function Cover(props: { index: number }) {
  const colors = () => covers[props.index]
  return (
    <svg viewBox="0 0 240 150" aria-hidden="true" class="block w-full">
      <rect width="240" height="150" fill={colors().sky} />
      <circle cx={58 + (props.index * 79) % 126} cy="52" r="32" fill={colors().sun} />
      <path fill={colors().hills} d={props.index % 2
        ? 'M0 50 Q55 42 120 89 T240 80 V150 H0Z' : 'M0 126 Q48 116 119 64 T240 55 V150 H0Z'} />
      <path fill={colors().land} d={props.index % 2
        ? 'M0 144 Q72 115 159 88 T240 61 V150 H0Z' : 'M0 71 Q51 64 136 109 T240 116 V150 H0Z'} />
      <path stroke={colors().sky} stroke-width=".6" fill="none" d="M0 126 Q85 112 172 134 T240 134 M0 130 Q86 115 169 137 T240 139" />
    </svg>
  )
}

const seed = [
  { id: 1, title: 'The quiet side of the peninsula', cover: 0, category: 'Travel', views: 8236, status: 'Published',
    body: 'At first light we followed a narrow path through the pines. Beyond the last bend the whole bay opened out, still and green.' },
  { id: 2, title: 'A studio built around the sun', cover: 1, category: 'Design', views: 5720, status: 'Published',
    body: 'The building has no clocks. In the morning, a band of sunlight moves across the plaster wall and reaches the workbench at noon.' },
  { id: 3, title: 'Notes from the northern coast', cover: 2, category: 'Field notes', views: 3812, status: 'Published',
    body: 'For three weeks the old lighthouse became a reading room, a kitchen, and a place to watch the weather change.' },
  { id: 4, title: 'Walking on loose ground', cover: 3, category: 'Travel', views: 0, status: 'Draft',
    body: 'The wind has redrawn the ridge since yesterday. Our footprints are already gone.' },
]
type Article = typeof seed[number]
const number = new Intl.NumberFormat('en-US')
const traffic = [409, 562, 431, 687, 671, 847, 512, 706, 734, 925, 832, 1042, 1128, 995].map(
  (readers, i) => ({ label: 'Apr ' + (i + 1), readers }),
)
const config = { readers: { label: 'Readers', color: 'var(--foreground)' } }
const eyebrow = 'text-xs font-semibold tracking-[.12em] uppercase'
const titleClass = 'font-heading text-3xl tracking-tight sm:text-4xl'

function Audience() {
  const days = createSignal(14)
  const range = () => traffic.slice(-days())
  const total = () => range().reduce((sum, day) => sum + day.readers, 0)
  return (
    <div class="grid gap-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class={titleClass}>Audience analytics</h2>
        <NativeSelect aria-label="Traffic period" value={days()} onChange={event => days(Number(event.currentTarget.value))}>
          <NativeSelectOption value="14">Last 14 days</NativeSelectOption>
          <NativeSelectOption value="7">Last 7 days</NativeSelectOption>
        </NativeSelect>
      </div>
      <div class="grid min-w-0 gap-6 md:grid-cols-3">
        <section class="min-w-0 border-y py-5 md:col-span-2">
          <h3 class={eyebrow}>Daily readers</h3>
          <p class="my-2 font-heading text-4xl tabular-nums" aria-live="polite">{number.format(total())} <span class="font-sans text-sm text-muted-foreground">over {days()} days</span></p>
          <ChartContainer config={config} class="border-0 p-0">
            <ChartPlot type="area" width={560} height={208} label="Readership by day" data={range} gradient tooltip />
          </ChartContainer>
        </section>
        <section class="border-y py-5">
          <h3 class={eyebrow}>Readers by location</h3>
          <ul class="mt-6 grid gap-5">
            {['United States', 'United Kingdom', 'Canada', 'France', 'Other'].map((country, i) => {
              const share = () => (days() === 14 ? [41, 21, 18, 11, 9] : [39, 24, 20, 12, 5])[i]
              return (
                <li key={country} class="grid gap-2">
                  <div class="flex justify-between text-sm">{country}<span class="tabular-nums">{share()}%</span></div>
                  <div class="h-1 bg-muted"><div class="h-1 bg-foreground" style={{ width: share() + '%' }} /></div>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

function Library(props: { selected: number; onPick: (index: number) => void; onUse?: () => void }) {
  const table = createSignal(false)
  const current = () => covers[props.selected]
  return (
    <div class="grid min-w-0 gap-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class={titleClass}>Media library</h2>
        <div role="group" aria-label="Media layout" class="flex gap-2">
          <Button type="button" variant="outline" aria-pressed={!table()} onClick={() => table(false)}>Grid</Button>
          <Button type="button" variant="outline" aria-pressed={table()} onClick={() => table(true)}>Table</Button>
        </div>
      </div>
      <div class="grid min-w-0 items-start gap-6 md:grid-cols-3">
        <div class="min-w-0 md:col-span-2">
          {table() ? (
            <Table>
              <TableHeader><TableRow>
                <TableHead>Illustration</TableHead><TableHead>Format</TableHead><TableHead>Palette</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {covers.map((cover, i) => (
                  <TableRow key={cover.name} data-state={props.selected === i ? 'selected' : undefined}>
                    <TableCell><button class="flex items-center gap-2 underline-offset-4 hover:underline" aria-pressed={props.selected === i} type="button" onClick={() => props.onPick(i)}>
                      <span class="w-12"><Cover index={i} /></span>{cover.name}
                    </button></TableCell>
                    <TableCell>SVG</TableCell><TableCell>{cover.sky}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {covers.map((cover, i) => (
                <button key={cover.name} class="grid gap-2 text-start text-sm underline-offset-4 hover:underline aria-pressed:underline" type="button" aria-pressed={props.selected === i} onClick={() => props.onPick(i)}>
                  <Cover index={i} />{cover.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <aside aria-label="Selected artwork" class="grid min-w-0 gap-3">
          <Cover index={props.selected} />
          <h3 class="font-heading text-2xl" aria-live="polite">{current().name}</h3>
          <p class="text-sm text-muted-foreground">Scalable vector · 8 × 5</p>
          {props.onUse ? <Button type="button" onClick={() => props.onUse?.()}>Use as cover</Button> : null}
        </aside>
      </div>
    </div>
  )
}

type Screen = 'Audience' | 'Articles' | 'Media' | 'Editor' | 'Covers'
const pages = ['Audience', 'Articles', 'Media'] as const

export function Sera01Block() {
  const articles = createSignal<Article[]>(seed)
  const screen = createSignal<Screen>('Audience')
  const query = createSignal('')
  const selected = createSignal(0)
  const notice = createSignal('')
  const draft = createSignal<Article>(seed[0])
  const matches = () => articles().filter(row =>
    (row.title + ' ' + row.category + ' ' + row.status).toLowerCase().includes(query().trim().toLowerCase()),
  )
  const popular = () => articles().filter(row => row.status === 'Published' && row.views > 0)
    .sort((a, b) => b.views - a.views).slice(0, 3)
  const editing = () => screen() === 'Editor' || screen() === 'Covers'

  function navigate(next: Screen) {
    notice('')
    screen(next)
  }
  function edit(row?: Article) {
    draft(row ?? { id: 0, title: '', category: 'Field notes', views: 0, cover: selected(), body: '', status: 'Draft' })
    navigate('Editor')
  }
  function update(patch: Partial<Article>) {
    draft({ ...draft(), ...patch })
  }
  function save(event: SubmitEvent) {
    event.preventDefault()
    const row = draft()
    const title = row.title.trim()
    if (!title) {
      notice('Enter a title for your article.')
      return
    }
    articles(row.id
      ? articles().map(item => item.id === row.id ? { ...row, title } : item)
      : [{ ...row, id: articles().length + 1, title }, ...articles()])
    query('')
    navigate('Articles')
    notice('Saved “' + title + '” in this preview.')
  }

  function directory(top: boolean) {
    const rows = () => top ? popular() : matches()
    return (
      <div class="grid min-w-0 gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class={top ? eyebrow : titleClass}>{top ? 'Top editorial' : 'Article directory'}</h2>
          {top ? <Button variant="link" onClick={() => navigate('Articles')}>All articles <ArrowRightIcon class="size-4 rtl:rotate-180" /></Button> :
            <Button onClick={() => edit()}>New article</Button>}
        </div>
        {!top ? (
          <Input type="search" aria-label="Search articles" placeholder="Search by title, section or status"
            value={query()} onInput={event => query(event.currentTarget.value)} />
        ) : null}
        {rows().length ? (
          <ul class="divide-y border-y">
            {rows().map(row => (
              <li key={row.id}>
                <button class="group flex w-full items-center gap-3 py-4 text-start sm:gap-5" type="button" onClick={() => edit(row)}>
                  <span class="hidden w-24 shrink-0 sm:block"><Cover index={row.cover} /></span>
                  <span class="grid min-w-0 flex-1 gap-1">
                    <span class={eyebrow + ' text-muted-foreground'}>{row.category}</span>
                    <span class="font-heading text-xl wrap-anywhere underline-offset-4 group-hover:underline sm:text-2xl">{row.title}</span>
                  </span>
                  {top ? <span class="text-sm tabular-nums">{number.format(row.views)} views</span> :
                    <Badge variant={row.status === 'Draft' ? 'outline' : 'secondary'}>{row.status}</Badge>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{top ? 'No reader data yet' : 'No articles found'}</EmptyTitle>
              <EmptyDescription>{top ? 'Published articles appear here when someone reads them.' : 'Try another title, or clear the search to see all articles.'}</EmptyDescription>
            </EmptyHeader>
            {!top ? <EmptyAction><Button variant="outline" onClick={() => query('')}>Clear search</Button></EmptyAction> : null}
          </Empty>
        )}
      </div>
    )
  }

  return (
    <div class="mx-auto grid w-full max-w-6xl min-w-0 gap-7 bg-background p-4 text-foreground sm:gap-10 sm:p-8">
      <header class="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <p class="font-heading text-3xl tracking-tight italic">Folio</p>
        {editing() ? (
          <Button variant="ghost" onClick={() => navigate(screen() === 'Covers' ? 'Editor' : 'Articles')}>
            {screen() === 'Covers' ? 'Back to editor' : 'Cancel'}
          </Button>
        ) : (
          <nav aria-label="Editorial workspace" class="flex flex-wrap items-center gap-x-4 gap-y-2">
            {pages.map(page => (
              <button key={page} class="py-2 text-sm underline-offset-8 hover:underline aria-pressed:underline"
                type="button" aria-pressed={screen() === page} onClick={() => navigate(page)}>{page}</button>
            ))}
          </nav>
        )}
      </header>
      <div role="status" class="text-sm wrap-anywhere empty:hidden">{notice()}</div>
      {screen() === 'Audience' ? <><Audience />{directory(true)}</> : null}
      {screen() === 'Articles' ? directory(false) : null}
      {screen() === 'Editor' ? (
        <form class="grid min-w-0 gap-6" onSubmit={save}>
          <h2 class={titleClass}>{draft().id ? 'Edit article' : 'New article'}</h2>
          <div class="grid min-w-0 items-start gap-6 md:grid-cols-3">
            <div class="grid min-w-0 gap-5 md:col-span-2">
              <Label class="grid gap-2">Title
                <Input required maxLength={160} value={draft().title} onInput={event => update({ title: event.currentTarget.value })} />
              </Label>
              <Label class="grid gap-2">Article body
                <Textarea class="min-h-48" value={draft().body} onInput={event => update({ body: event.currentTarget.value })} />
              </Label>
            </div>
            <div class="grid min-w-0 gap-4">
              <Cover index={draft().cover} />
              <Button type="button" variant="outline" onClick={() => { selected(draft().cover); navigate('Covers') }}>
                Change cover
              </Button>
              <Label class="grid gap-2">Section
                <NativeSelect value={draft().category} onChange={event => update({ category: event.currentTarget.value })}>
                  {['Field notes', 'Design', 'Travel'].map(name => <NativeSelectOption key={name} value={name}>{name}</NativeSelectOption>)}
                </NativeSelect>
              </Label>
              <Label class="grid gap-2">Status
                <NativeSelect value={draft().status} onChange={event => update({ status: event.currentTarget.value })}>
                  <NativeSelectOption value="Draft">Draft</NativeSelectOption>
                  <NativeSelectOption value="Published">Published</NativeSelectOption>
                </NativeSelect>
              </Label>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-end gap-4 border-t pt-4">
            <p class="text-sm text-muted-foreground">Changes last until you reload.</p>
            <Button type="submit">Save article</Button>
          </div>
        </form>
      ) : null}
      {screen() === 'Covers' ? <Library selected={selected()} onPick={index => selected(index)}
        onUse={() => { update({ cover: selected() }); navigate('Editor') }} /> : null}
      {screen() === 'Media' ? <Library selected={selected()} onPick={index => selected(index)} /> : null}
    </div>
  )
}
