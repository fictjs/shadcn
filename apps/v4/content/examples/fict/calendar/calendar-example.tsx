import { Calendar as CalendarIcon, ChevronDown as ChevronDownIcon, Clock2 as Clock2Icon } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { $state } from 'fict'
import { Example, ExampleWrapper } from '@/components/ui/example'
import { Button } from '@/components/ui/button'
import { Calendar, CalendarDayButton, type CalendarDateRange as DateRange, type CalendarDayProps } from '@/components/ui/calendar'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

function addDays(date: Date, count: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + count)
  return result
}

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })
const shortDate = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: '2-digit' })
const outOfRange = (date: Date) => date > new Date() || date < new Date(1900, 0, 1)

export default function CalendarExample() {
  return (
    <ExampleWrapper>
      <CalendarSingle />
      <CalendarMultiple />
      <CalendarWeekNumbers />
      <CalendarBookedDates />
      <CalendarRange />
      <CalendarRangeMultipleMonths />
      <CalendarWithTime />
      <CalendarWithPresets />
      <CalendarCustomDays />
      <DatePickerSimple />
      <DataPickerWithDropdowns />
      <DatePickerWithRange />
      <CalendarInCard />
      <CalendarInPopover />
    </ExampleWrapper>
  )
}

function CalendarInCard() {
  return (
    <Example title="In Card">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar mode="single" />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarInPopover() {
  return (
    <Example title="In Popover">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" class="px-2.5 font-normal">
            <Icon icon={CalendarIcon} data-icon="inline-start" />
            Open Calendar
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar mode="single" />
        </PopoverContent>
      </Popover>
    </Example>
  )
}

function CalendarSingle() {
  let date = $state<Date | undefined>(new Date(new Date().getFullYear(), new Date().getMonth(), 12))
  function setDate(value: Date | undefined) {
    date = value
  }
  return (
    <Example title="Single">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar mode="single" selected={date} onSelect={setDate} captionLayout="dropdown" />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarMultiple() {
  return (
    <Example title="Multiple">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar mode="multiple" />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarRange() {
  let dateRange = $state<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 0, 12),
    to: addDays(new Date(new Date().getFullYear(), 0, 12), 30),
  })
  function setDateRange(value: DateRange | undefined) {
    dateRange = value
  }

  return (
    <Example title="Range" containerClassName="lg:col-span-full 2xl:col-span-full" class="p-12">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="range"
            defaultMonth={dateRange?.from}
            selected={dateRange}
            onSelect={setDateRange}
            numberOfMonths={2}
            disabled={outOfRange}
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarRangeMultipleMonths() {
  let range = $state<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 3, 12),
    to: addDays(new Date(new Date().getFullYear(), 3, 12), 60),
  })
  function setRange(value: DateRange | undefined) {
    range = value
  }

  return (
    <Example
      title="Range Multiple Months"
      containerClassName="lg:col-span-full 2xl:col-span-full"
      class="p-12"
    >
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="range"
            defaultMonth={range?.from}
            selected={range}
            onSelect={setRange}
            numberOfMonths={3}
            locale="es-ES"
            fixedWeeks
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarBookedDates() {
  let date = $state<Date | undefined>(new Date(new Date().getFullYear(), 1, 3))
  function setDate(value: Date | undefined) {
    date = value
  }
  const bookedDates = Array.from({ length: 15 }, (_, i) => new Date(new Date().getFullYear(), 1, 12 + i))

  return (
    <Example title="Booked Dates">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="single"
            defaultMonth={date}
            selected={date}
            onSelect={setDate}
            disabled={bookedDates}
            modifiers={{
              booked: bookedDates,
            }}
            modifiersClassNames={{
              booked: 'line-through disabled:opacity-100',
            }}
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarWithTime() {
  let date = $state<Date | undefined>(new Date(new Date().getFullYear(), new Date().getMonth(), 12))
  function setDate(value: Date | undefined) {
    date = value
  }

  return (
    <Example title="With Time">
      <Card size="sm" class="mx-auto w-fit">
        <CardContent>
          <Calendar mode="single" selected={date} onSelect={setDate} class="p-0" />
        </CardContent>
        <CardFooter class="border-t bg-card">
          <FieldGroup>
            <Field>
              <FieldLabel for="time-from">Start Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-from"
                  type="time"
                  step="1"
                  defaultValue="10:30:00"
                  class="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <Icon icon={Clock2Icon} class="text-muted-foreground" />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="time-to">End Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-to"
                  type="time"
                  step="1"
                  defaultValue="12:30:00"
                  class="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <Icon icon={Clock2Icon} class="text-muted-foreground" />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardFooter>
      </Card>
    </Example>
  )
}

function PriceButton({ children, modifiers, day, ...props }: CalendarDayProps) {
  const date = day instanceof Date ? day : day.date
  const isWeekend = date.getDay() === 0 || date.getDay() === 6
  return (
    <CalendarDayButton day={day} modifiers={modifiers} {...props}>
      {children}
      {!modifiers?.outside && <span class="text-xs">{isWeekend ? '$120' : '$100'}</span>}
    </CalendarDayButton>
  )
}

function CalendarCustomDays() {
  let range = $state<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 11, 8),
    to: addDays(new Date(new Date().getFullYear(), 11, 8), 10),
  })
  function setRange(value: DateRange | undefined) {
    range = value
  }

  return (
    <Example title="Custom Days">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="range"
            defaultMonth={range?.from}
            selected={range}
            onSelect={setRange}
            numberOfMonths={1}
            captionLayout="dropdown"
            class="[--cell-size:--spacing(10)] md:[--cell-size:--spacing(12)]"
            formatters={{
              formatMonthDropdown: (date) => {
                return date.toLocaleString('default', { month: 'long' })
              },
            }}
            components={{ DayButton: PriceButton }}
          />
        </CardContent>
      </Card>
    </Example>
  )
}

function CalendarWithPresets() {
  let date = $state<Date | undefined>(new Date(new Date().getFullYear(), 1, 12))
  function setDate(value: Date | undefined) {
    date = value
  }
  let currentMonth = $state<Date>(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  function setCurrentMonth(value: Date) {
    currentMonth = value
  }

  return (
    <Example title="With Presets">
      <Card class="mx-auto w-fit max-w-[300px]" size="sm">
        <CardContent class="px-4">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            month={currentMonth}
            onMonthChange={setCurrentMonth}
            fixedWeeks
            class="p-0 [--cell-size:--spacing(9.5)]"
          />
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2 border-t">
          {[
            { label: 'Today', value: 0 },
            { label: 'Tomorrow', value: 1 },
            { label: 'In 3 days', value: 3 },
            { label: 'In a week', value: 7 },
            { label: 'In 2 weeks', value: 14 },
          ].map((preset) => (
            <Button
              key={preset.value}
              variant="outline"
              size="sm"
              class="flex-1"
              onClick={() => {
                const newDate = addDays(new Date(), preset.value)
                setDate(newDate)
                setCurrentMonth(new Date(newDate.getFullYear(), newDate.getMonth(), 1))
              }}
            >
              {preset.label}
            </Button>
          ))}
        </CardFooter>
      </Card>
    </Example>
  )
}

function DatePickerSimple() {
  let date = $state<Date | undefined>(undefined)
  function setDate(value: Date | undefined) {
    date = value
  }

  return (
    <Example title="Date Picker Simple">
      <Field class="mx-auto w-72">
        <FieldLabel for="date-picker-simple">Date</FieldLabel>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" id="date-picker-simple" class="justify-start px-2.5 font-normal">
              <Icon icon={CalendarIcon} data-icon="inline-start" />
              {date ? longDate.format(date) : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={setDate} />
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  )
}

function DatePickerWithRange() {
  let date = $state<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 0, 20),
    to: addDays(new Date(new Date().getFullYear(), 0, 20), 20),
  })
  function setDate(value: DateRange | undefined) {
    date = value
  }

  return (
    <Example title="Date Picker Range">
      <Field class="mx-auto w-72">
        <FieldLabel for="date-picker-range">Date Picker Range</FieldLabel>
        <Popover>
          <PopoverTrigger asChild>
            <Button id="date-picker-range" variant="outline" class="justify-start px-2.5 font-normal">
              <Icon icon={CalendarIcon} data-icon="inline-start" />
              {date?.from ? (
                date.to ? (
                  <>
                    {shortDate.format(date.from)} - {shortDate.format(date.to)}
                  </>
                ) : (
                  shortDate.format(date.from)
                )
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={setDate}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  )
}

function DataPickerWithDropdowns() {
  let date = $state<Date | undefined>(undefined)
  function setDate(value: Date | undefined) {
    date = value
  }
  let open = $state(false)
  function setOpen(value: typeof open) {
    open = value
  }

  return (
    <Example title="Date Picker with Dropdowns">
      <Field class="mx-auto w-72">
        <Popover open={open} onOpenChange={setOpen}>
          <FieldLabel for="date-picker-with-dropdowns-desktop">Date</FieldLabel>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker-with-dropdowns-desktop"
              class="justify-start px-2.5 font-normal"
            >
              {date ? longDate.format(date) : <span>Pick a date</span>}
              <Icon icon={ChevronDownIcon} data-icon="inline-start" class="ml-auto" />
            </Button>
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={setDate} captionLayout="dropdown" />
            <div class="flex gap-2 border-t p-2">
              <Button variant="outline" size="sm" class="w-full" onClick={() => setOpen(false)}>
                Done
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  )
}

function CalendarWeekNumbers() {
  let date = $state<Date | undefined>(new Date(new Date().getFullYear(), 1, 3))
  function setDate(value: Date | undefined) {
    date = value
  }

  return (
    <Example title="Week Numbers" class="justify-center">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar mode="single" defaultMonth={date} selected={date} onSelect={setDate} showWeekNumber />
        </CardContent>
      </Card>
    </Example>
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
