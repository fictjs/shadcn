import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardFooter } from '@/components/ui/card'

const presets = [
  ['Today', 0],
  ['Tomorrow', 1],
  ['In 3 days', 3],
  ['In a week', 7],
  ['In 2 weeks', 14],
] as const

export default function CalendarPresetsExample() {
  let date = $state<Date | null>(new Date())
  let cursor = $state(new Date())

  function selectPreset(offset: number) {
    const next = new Date()
    next.setDate(next.getDate() + offset)
    date = next
    cursor = next
  }

  return (
    <Card class="mx-auto w-fit max-w-[300px]" size="sm">
      <CardContent>
        <Calendar
          value={date}
          onChange={next => { date = next }}
          focusedValue={cursor}
          onFocusChange={next => { cursor = next }}
          weeksInMonth={6}
          class="border-0 p-0"
        />
      </CardContent>
      <CardFooter class="flex flex-wrap gap-2 border-t">
        {presets.map(([label, offset]) => (
          <Button key={label} variant="outline" size="sm" class="flex-1" onPress={() => selectPreset(offset)}>
            {label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  )
}
