import { cn, clamp, formatNumber } from '@/lib/utils'
import { $state } from 'fict'
import { Button } from '@/components/ui/button'

export default function UtilsDemoExample() {
  let limit = $state(7500)
  return (
    <div class="grid justify-items-start gap-3">
      <output class={cn('font-mono text-sm', limit === 10000 && 'text-destructive')}>
        {formatNumber(limit)} of {formatNumber(10000)} requests
      </output>
      <div class="flex gap-2">
        <Button variant="outline" onClick={() => limit = clamp(limit - 2500, 0, 10000)}>Subtract</Button>
        <Button onClick={() => limit = clamp(limit + 2500, 0, 10000)}>Add</Button>
      </div>
    </div>
  )
}
