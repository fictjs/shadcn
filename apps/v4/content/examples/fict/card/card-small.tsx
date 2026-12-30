import { $state } from 'fict'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronRightIcon } from '@/lib/component-icons'

export default function CardSmallExample() {
  let details = $state(false)
  let setup = $state(false)
  let frequency = $state('Weekly')
  let news = $state(false)
  return (
    <div class="mx-auto grid w-full max-w-sm gap-4">
      <Card size="sm" class="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Small Card</CardTitle>
          <CardDescription>This card uses the small size variant.</CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            The card component supports a size prop that can be set to &quot;sm&quot; for a more compact appearance.
          </p>
          {details && (
            <p class="mt-2 text-sm text-muted-foreground">Compact spacing leaves more room for your reports.</p>
          )}
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            size="sm"
            class="w-full"
            aria-expanded={details}
            onClick={() => {
              details = !details
            }}
          >
            Action
          </Button>
        </CardFooter>
      </Card>
      <Card size="sm" class="mx-auto w-full max-w-xs">
        <CardHeader>
          <CardTitle>Scheduled reports</CardTitle>
          <CardDescription>{frequency} snapshots. No more manual exports.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul class="grid gap-2 py-2 text-sm">
            {[
              'Choose a schedule (daily, or weekly).',
              'Send to channels or specific teammates.',
              'Include charts, tables, and key metrics.',
            ].map(item => (
              <li key={item} class="flex gap-2">
                <ChevronRightIcon class="mt-0.5 size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {setup && (
            <label class="grid gap-1 text-sm">
              Schedule
              <NativeSelect
                value={frequency}
                onChange={event => {
                  frequency = event.currentTarget.value
                }}
              >
                <NativeSelectOption value="Daily">Daily</NativeSelectOption>
                <NativeSelectOption value="Weekly">Weekly</NativeSelectOption>
              </NativeSelect>
            </label>
          )}
        </CardContent>
        <CardFooter class="flex-col gap-2">
          <Button
            size="sm"
            class="w-full"
            aria-expanded={setup}
            onClick={() => {
              setup = !setup
            }}
          >
            {setup ? 'Done' : 'Set up scheduled reports'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            class="w-full"
            aria-expanded={news}
            onClick={() => {
              news = !news
            }}
          >
            See what&apos;s new
          </Button>
          {news && <p class="text-sm text-muted-foreground">Daily reports now include charts and key metrics.</p>}
        </CardFooter>
      </Card>
    </div>
  )
}
