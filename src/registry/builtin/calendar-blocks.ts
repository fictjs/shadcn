import { blockSource } from './source-template'

function calendar(id: number, description: string, body: string, imports = '') {
  const number = String(id).padStart(2, '0')
  const source = [
    body.includes('createSignal') && "import { createSignal } from 'fict/advanced'",
    body.includes('<Calendar ') && "import { Calendar } from '@/components/ui/calendar'",
    body.includes('<Button') && "import { Button } from '@/components/ui/button'",
    body.includes('<Card') && "import { Card } from '@/components/ui/card'",
    body.includes('<Label') && "import { Label } from '@/components/ui/label'",
    body.includes('<TimePicker') && "import { TimePicker } from '@/components/ui/time-picker'",
    body.includes('<NativeSelect') && "import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'",
    imports,
  ].filter(Boolean).join('\n')
  return blockSource('calendar-' + number, description, source + `

export function Calendar${number}Block() {
  ${body.trim()}
}
`)
}

const stay = `const start = new Date()
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)`

function timeFields(inline: boolean) {
  return `return (
    <Card class="w-fit gap-4 p-3">
      <Calendar class="border-0 p-0" mode="single" defaultSelected={new Date()} />
      <div class="grid ${inline ? 'grid-cols-2' : 'grid-cols-1'} gap-3 border-t pt-3">
        <Label class="grid gap-2">Start Time <TimePicker precision="second" defaultValue="10:30:00" /></Label>
        <Label class="grid gap-2">End Time <TimePicker precision="second" defaultValue="12:30:00" /></Label>
      </div>
    </Card>
  )`
}

export const calendarBlocks = [
  calendar(1, 'Single date', 'return <Calendar mode="single" defaultSelected={new Date()} />'),
  calendar(2, 'Select a date across two months', 'return <Calendar mode="single" numberOfMonths={2} defaultSelected={new Date()} />'),
  calendar(3, 'Select up to five days', `const dates = createSignal<Date[]>([new Date()])
  return (
    <div class="grid w-fit gap-2">
      <Calendar mode="multiple" numberOfMonths={2} max={5} selected={dates} onSelect={next => dates(next ?? [])} />
      <output class="text-sm text-muted-foreground">{dates().length} of 5 days selected</output>
    </div>
  )`),
  calendar(4, 'Date range in a single month', `${stay}
  return <Calendar mode="range" defaultSelected={{ from: start, to: end }} />`),
  calendar(5, 'Date range spanning two months', `${stay}
  return <Calendar mode="range" numberOfMonths={2} defaultSelected={{ from: start, to: end }} />`),
  calendar(6, 'Five-night minimum stay', `return <Calendar mode="range" min={5} footer="Choose at least five nights" />`),
  calendar(7, 'Minimum and maximum stay', `return <Calendar mode="range" numberOfMonths={2} min={2} max={20} footer="Choose 2 to 20 nights" />`),
  calendar(8, 'Prevent past dates', `return <Calendar mode="single" disabled={{ before: new Date() }} />`),
  calendar(9, 'Weekday reservations', `return <Calendar mode="range" numberOfMonths={2} disabled={{ dayOfWeek: [0, 6] }} excludeDisabled />`),
  calendar(10, 'Jump to today', `const month = createSignal(new Date())
  const date = createSignal<Date | undefined>(new Date())
  function today() {
    const now = new Date()
    month(now)
    date(now)
  }
  return (
    <Card class="w-fit gap-3 p-3">
      <header class="flex items-center justify-between gap-2">
        <strong class="text-sm">Appointment</strong>
        <Button type="button" variant="outline" size="sm" onClick={today}>Today</Button>
      </header>
      <Calendar class="border-0 p-0" mode="single" selected={date} onSelect={next => date(next)} month={month} onMonthChange={month} />
    </Card>
  )`),
  calendar(11, 'Bounded months', `const year = new Date().getFullYear()
  return <Calendar mode="range" numberOfMonths={2} startMonth={new Date(year, 5, 1)} endMonth={new Date(year, 6, 31)} />`),
  calendar(12, 'Change calendar language', `const locale = createSignal('es-ES')
  return (
    <Card class="w-fit gap-3 p-3">
      <div class="flex items-center justify-between">
        <strong>{locale() === 'es-ES' ? 'Fechas del viaje' : 'Travel dates'}</strong>
        <NativeSelect aria-label="Language" value={locale()} onChange={event => locale(event.currentTarget.value)}>
          <NativeSelectOption value="es-ES">Español</NativeSelectOption>
          <NativeSelectOption value="en-US">English</NativeSelectOption>
        </NativeSelect>
      </div>
      <Calendar class="border-0 p-0" mode="range" numberOfMonths={2} locale={locale} />
    </Card>
  )`),
  calendar(13, 'Choose month and year dropdowns', `type Caption = 'dropdown' | 'dropdown-years' | 'dropdown-months'
  const caption = createSignal<Caption>('dropdown')
  return (
    <div class="grid w-fit gap-3">
      <Calendar mode="single" captionLayout={caption()} />
      <Label class="flex items-center justify-between gap-2">Dropdown
        <NativeSelect value={caption()} onChange={event => caption(event.currentTarget.value as Caption)}>
          <NativeSelectOption value="dropdown">Month and year</NativeSelectOption>
          <NativeSelectOption value="dropdown-months">Month</NativeSelectOption>
          <NativeSelectOption value="dropdown-years">Year</NativeSelectOption>
        </NativeSelect>
      </Label>
    </div>
  )`),
  calendar(14, 'Unavailable dates', `const month = new Date()
  const booked = [4, 6, 7, 12, 18, 22, 23, 24].map(day => new Date(month.getFullYear(), month.getMonth(), day))
  return <Calendar mode="single" disabled={booked} classNames={{ disabled: 'line-through' }} footer="Struck dates are fully booked" />`),
  calendar(15, 'ISO week numbers', 'return <Calendar mode="single" showWeekNumber ISOWeek />'),
  calendar(16, 'Start and end time', timeFields(false)),
  calendar(17, 'Inline time inputs', timeFields(true)),
  calendar(18, 'Responsive day size', 'return <Calendar mode="single" class="[--cell-size:2rem] sm:[--cell-size:2.75rem] lg:[--cell-size:3.25rem]" />'),
  calendar(19, 'Quick date presets', `const date = createSignal(new Date())
  const presets = [['Today', 0], ['Tomorrow', 1], ['In a week', 7], ['In a month', 30]] as const
  function choose(offset: number) {
    const next = new Date()
    next.setDate(next.getDate() + offset)
    date(next)
    month(next)
  }
  const month = createSignal(new Date())
  return (
    <Card class="w-fit gap-3 p-3">
      <Calendar class="border-0 p-0" mode="single" fixedWeeks required selected={date} month={month} onMonthChange={month}
        onSelect={day => { if (day) date(day) }} />
      <div class="grid grid-cols-2 gap-2">
        {presets.map(([title, offset]) => <Button key={title} variant="outline" size="sm" type="button" onClick={() => choose(offset)}>{title}</Button>)}
      </div>
    </Card>
  )`),
  calendar(20, 'Pick an available time slot', `const date = createSignal(new Date())
  const slot = createSignal('10:00')
  const slots = ['09:00', '09:30', '10:00', '10:30', '13:00', '15:30']
  return (
    <Card class="w-fit gap-3 p-4">
      <div class="flex flex-wrap gap-4">
        <Calendar class="border-0 p-0" mode="single" selected={date} required showOutsideDays={false} onSelect={day => { if (day) date(day) }} />
        <div class="grid grid-cols-3 gap-2 sm:grid-cols-1">
          {slots.map(time => (
            <Button key={time} type="button" aria-pressed={slot() === time} onClick={() => slot(time)}
              variant={slot() === time ? 'default' : 'outline'}>{time}</Button>
          ))}
        </div>
      </div>
      <output class="border-t pt-3 text-sm">{date().toLocaleDateString()} at {slot()}</output>
    </Card>
  )`),
  calendar(21, 'Daily rates and custom captions', `function price(day: Date, state: { outside: boolean }) {
    return <>{day.getDate()}{!state.outside ? <small>{day.getDay() % 6 === 0 ? '$120' : '$90'}</small> : null}</>
  }
  return (
    <Calendar mode="range" captionLayout="dropdown" min={1} dayContent={price} class="[--cell-size:2.75rem]"
      formatters={{ formatMonthDropdown: day => day.toLocaleString('en-US', { month: 'long' }) }} />
  )`),
  calendar(22, 'Choose a date in a popover', `return (
    <div class="grid gap-2">
      <Label for="birthday">Date of birth</Label>
      <DatePicker id="birthday" name="birthday" calendarProps={{ captionLayout: 'dropdown', fromYear: 1900, toYear: new Date().getFullYear() }} />
    </div>
  )`, "import { DatePicker } from '@/components/ui/date-picker'"),
  calendar(23, 'Choose travel dates', `return (
    <div class="grid gap-2">
      <Label for="travel">Travel dates</Label>
      <DateRangePicker id="travel" name="from" endName="to" calendarProps={{ captionLayout: 'dropdown' }} />
    </div>
  )`, "import { DateRangePicker } from '@/components/ui/date-picker'"),
  calendar(24, 'Choose a date and time', `return (
    <div class="flex flex-wrap items-end gap-3">
      <div class="grid gap-2">
        <Label for="appointment">Date</Label>
        <DatePicker id="appointment" name="appointment" calendarProps={{ captionLayout: 'dropdown' }} />
      </div>
      <Label class="grid gap-2">Time <TimePicker name="time" precision="second" defaultValue="10:30:00" /></Label>
    </div>
  )`, "import { DatePicker } from '@/components/ui/date-picker'"),
  calendar(25, 'Schedule an appointment', `const start = createSignal('10:30:00')
  return (
    <div class="flex flex-wrap items-end gap-3">
      <div class="grid gap-2">
        <Label for="meeting">Date</Label>
        <DatePicker id="meeting" calendarProps={{ captionLayout: 'dropdown' }} />
      </div>
      <Label class="grid gap-2">From <TimePicker value={start} precision="second" onValueChange={start} /></Label>
      <Label class="grid gap-2">To <TimePicker min={start()} precision="second" defaultValue="11:30:00" /></Label>
    </div>
  )`, "import { DatePicker } from '@/components/ui/date-picker'"),
  calendar(26, 'Start and end timestamps', `const from = createSignal<Date | undefined>(new Date())
  return (
    <div class="grid grid-cols-[auto_auto] items-end gap-3">
      <div class="grid gap-2">
        <Label for="from">From</Label>
        <DatePicker id="from" name="from" value={from} onValueChange={day => from(day)} />
      </div>
      <TimePicker aria-label="Start time" name="start" precision="second" defaultValue="09:30:00" />
      <div class="grid gap-2">
        <Label for="to">To</Label>
        <DatePicker id="to" name="to" calendarProps={{ minValue: from() }} />
      </div>
      <TimePicker aria-label="End time" name="end" precision="second" defaultValue="17:30:00" />
    </div>
  )`, "import { DatePicker } from '@/components/ui/date-picker'"),
  calendar(27, 'Filter analytics by date range', `const data = Array.from({ length: 30 }, (_, index) => ({
    day: new Date(2026, 3, index + 1), label: 'Apr ' + (index + 1), views: 80 + (index * 71) % 170,
  }))
  const range = createSignal<CalendarDateRange | undefined>({ from: data[6].day, to: data[20].day })
  const visible = () => {
    const { from, to } = range() ?? {}
    return data.filter(row => (!from || row.day >= from) && (!to || row.day <= to))
  }
  return (
    <Card class="w-full max-w-2xl gap-4 p-5">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <strong>Web Analytics</strong>
        <DateRangePicker value={range} onValueChange={next => range(next)} calendarProps={{
          numberOfMonths: 1, startMonth: data[0].day, endMonth: data[29].day, showOutsideDays: false,
        }} />
      </header>
      <ChartContainer config={{ views: { label: 'Visitors', color: 'var(--chart-1)' } }} class="border-0 p-0">
        <ChartPlot type="area" label="Daily visitors" data={visible} gradient tooltip />
      </ChartContainer>
    </Card>
  )`, `import { DateRangePicker } from '@/components/ui/date-picker'
import type { CalendarDateRange } from '@/components/ui/calendar'
import { ChartContainer, ChartPlot } from '@/components/ui/chart'`),
  calendar(28, 'Type or select a subscription date', `return (
    <div class="grid gap-2">
      <Label for="subscription">Subscription date</Label>
      <DateInput id="subscription" defaultValue="June 1, 2025" />
    </div>
  )`, "import { DateInput } from '@/components/ui/date-input'"),
  calendar(29, 'Schedule with natural language', `const text = createSignal('In 2 days')
  const date = () => parseDateInput(text())
  return (
    <div class="grid gap-2">
      <Label for="schedule">Schedule date</Label>
      <DateInput id="schedule" value={text()} onValueChange={text} placeholder="Tomorrow or next week" />
      <output class="text-xs text-muted-foreground">{date()?.toDateString() ?? 'Enter a valid date'}</output>
    </div>
  )`, "import { DateInput, parseDateInput } from '@/components/ui/date-input'"),
  calendar(30, 'Compact localized date interval', `const range = createSignal<CalendarDateRange | undefined>(undefined)
  const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
  const summary = () => {
    const { from, to } = range() ?? {}
    return from && to ? format.formatRange(from, to) : 'Select a start and end date'
  }
  return (
    <div class="grid gap-2">
      <Label for="dates">Dates</Label>
      <DateRangePicker id="dates" value={range} onValueChange={next => range(next)} />
      <output class="text-sm text-muted-foreground">{summary()}</output>
    </div>
  )`, `import { DateRangePicker } from '@/components/ui/date-picker'
import type { CalendarDateRange } from '@/components/ui/calendar'`),
  calendar(31, 'Agenda by day', `const day = createSignal(new Date())
  const events = createSignal([
    { day: day().toDateString(), title: 'Team sync', time: '09:30' },
    { day: day().toDateString(), title: 'Design review', time: '14:00' },
  ])
  function add() {
    events([...events(), { day: day().toDateString(), title: 'Focus time', time: '16:00' }])
  }
  const visible = () => events().filter(event => event.day === day().toDateString())
  return (
    <Card class="w-fit gap-3 p-4">
      <Calendar selected={day} required onSelect={next => { if (next) day(next) }} class="border-0 p-0" />
      <div class="flex items-center justify-between gap-2 border-t pt-3">
        <strong class="text-sm">{day().toDateString()}</strong>
        <Button type="button" variant="outline" size="sm" onClick={add}>Add event</Button>
      </div>
      <ul class="grid gap-2" aria-live="polite">
        {visible().map((event, i) => <li key={i} class="flex justify-between rounded-lg bg-muted p-2 text-sm">{event.title}<time>{event.time}</time></li>)}
      </ul>
    </Card>
  )`),
  calendar(32, 'Choose a date from a bottom drawer', `const open = createSignal(false)
  const date = createSignal<Date | undefined>(undefined)
  function select(next?: Date) {
    date(next)
    open(false)
  }
  return (
    <Drawer open={open} onOpenChange={(next: boolean) => open(next)}>
      <DrawerTrigger asChild><Button variant="outline">{date()?.toDateString() ?? 'Pick a date'}</Button></DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Choose a date</DrawerTitle>
          <DrawerDescription>Select the day to save and close.</DrawerDescription>
        </DrawerHeader>
        <Calendar class="mx-auto" selected={date} onSelect={select} captionLayout="dropdown" />
      </DrawerContent>
    </Drawer>
  )`, "import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'"),
]
