import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'

export default function TriggerDelays() {
  const events = createSignal('')
  return (
    <div class="p-20">
      <HoverCard openDelay={30000} closeDelay={30000}>
        <HoverCardTrigger asChild delay={0} closeDelay={0}
          onPointerEnter={() => events('pointer')} onFocus={() => events('focus')}>
          <Button>Show profile</Button>
        </HoverCardTrigger>
        <HoverCardContent>Ada Lovelace</HoverCardContent>
      </HoverCard>
      <button>Outside</button>
      <output>{events()}</output>
    </div>
  )
}
