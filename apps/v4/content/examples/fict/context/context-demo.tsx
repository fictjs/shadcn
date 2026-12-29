import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Progress } from '@/components/ui/progress'

const limit = 64000
const rows = [
  { label: 'Input', value: 12600 },
  { label: 'Output', value: 2200 },
  { label: 'Reasoning', value: 1200 },
]
const used = rows.reduce((sum, row) => sum + row.value, 0)
const percent = Math.round(used / limit * 100)
const format = new Intl.NumberFormat('en-US')

export default function ContextDemoExample() {
  let open = $state(false)
  function setOpen(value: boolean) { open = value }
  return (
    <HoverCard open={open} onOpenChange={setOpen} openDelay={40} closeDelay={180}>
      <HoverCardTrigger asChild>
        <Button size="sm" variant="outline" aria-expanded={open} onClick={() => setOpen(true)}>
          {percent}% context
        </Button>
      </HoverCardTrigger>
      <HoverCardContent class="grid w-64 gap-3 text-sm">
        <div class="flex items-center justify-between">
          <strong>Tokens</strong>
          <span>{format.format(used)} / {format.format(limit)}</span>
        </div>
        <Progress value={percent} aria-label="Context used" />
        <dl class="grid gap-1">
          {rows.map(row => (
            <div key={row.label} class="flex items-center justify-between">
              <dt class="text-muted-foreground">{row.label}</dt>
              <dd class="tabular-nums">{format.format(row.value)}</dd>
            </div>
          ))}
        </dl>
      </HoverCardContent>
    </HoverCard>
  )
}
