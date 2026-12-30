import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Popover, PopoverTrigger } from '@/components/ui/popover'
import { HoverCard, HoverCardTrigger } from '@/components/ui/hover-card'
import { Tooltip, TooltipTrigger } from '@/components/ui/tooltip'

export default function TriggerPanels() {
  const open = createSignal(false)
  const changes = createSignal(0)
  return (
    <div style={{ margin: '200px auto', width: '340px' }}>
      <button onClick={() => open(true)}>External</button>
      <PopoverTrigger isOpen={open()} onOpenChange={next => {
        changes(changes() + 1)
        open(next)
      }}>
        <Button variant="outline">Preferences</Button>
        <Popover className="options" placement="bottom start">
          <label>Color<input /></label>
          <Button onPress={() => open(false)}>Done</Button>
        </Popover>
      </PopoverTrigger>
      <TooltipTrigger delay={0}>
        <Button variant="ghost">Hint</Button>
        <Tooltip>Save a copy</Tooltip>
      </TooltipTrigger>
      <HoverCardTrigger delay={0} closeDelay={0}>
        <Button variant="link">Author</Button>
        <HoverCard placement="start" dir="rtl">Profile information</HoverCard>
      </HoverCardTrigger>
      <output>{changes()}</output>
    </div>
  )
}
