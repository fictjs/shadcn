import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ChevronDownIcon } from '@/lib/component-icons'

export default function DatePickerBasicExample() {
  let date = $state<Date | null>(null)
  return (
    <label class="grid gap-2">
      Date
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            class="w-48 justify-between text-start font-normal data-[empty=true]:text-muted-foreground"
            data-empty={!date}
          >
            {date ? date.toLocaleDateString('en-US', { dateStyle: 'long' }) : 'Pick a date'}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar
            value={date}
            onValueChange={value => {
              date = value
            }}
          />
        </PopoverContent>
      </Popover>
    </label>
  )
}
