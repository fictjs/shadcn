import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Calendar, type CalendarDateRange } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from '@/lib/component-icons'

export default function DatePickerRangeExample() {
  const year = new Date().getFullYear()
  let range = $state<CalendarDateRange>({ from: new Date(year, 0, 20), to: new Date(year, 1, 9) })
  const formatDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
  return (
    <label class="grid gap-2">
      Date Picker Range
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" class="justify-start text-start font-normal">
            <CalendarIcon />
            {range.from ? formatDate.format(range.from) : 'Pick a date'}
            {range.to ? ' - ' + formatDate.format(range.to) : ''}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" class="w-auto max-w-[calc(100vw-2rem)] overflow-auto p-0">
          <Calendar
            mode="range"
            numberOfMonths={2}
            defaultMonth={new Date(year, 0, 1)}
            selected={range}
            onSelect={value => {
              if (value && !(value instanceof Date)) range = value
            }}
          />
        </PopoverContent>
      </Popover>
    </label>
  )
}
