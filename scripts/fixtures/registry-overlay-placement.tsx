import { createSignal } from 'fict/advanced'
import { DirectionProvider } from '@/components/ui/direction'
import { Popover, PopoverTrigger, PopoverContent, PopoverPortal } from '@/components/ui/popover'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export default function OverlayPlacement() {
  const side = createSignal<'bottom start' | 'top start'>('bottom start')
  return (
    <div style={{ width: '360px', margin: '240px auto' }}>
      <Popover placement={side()} offset={12} crossOffset={-8} className="parent">
        <PopoverTrigger>Parent</PopoverTrigger>
        <PopoverPortal>
          <PopoverContent avoidCollisions={false}>
            <button onClick={() => side('top start')}>Move</button>
            <Popover placement="right bottom" offset={9}>
              <PopoverTrigger>Nested</PopoverTrigger>
              <PopoverContent portalled={false} className="nested" avoidCollisions={false}>Child panel</PopoverContent>
            </Popover>
          </PopoverContent>
        </PopoverPortal>
      </Popover>
      <DirectionProvider dir="rtl">
        <TooltipProvider delayDuration={0}>
          <Tooltip placement="start">
            <TooltipTrigger>Hint</TooltipTrigger>
            <TooltipContent avoidCollisions={false}>Help</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <HoverCard placement="left" offset={18} openDelay={0} closeDelay={0}>
          <HoverCardTrigger render={<button />}>Contact</HoverCardTrigger>
          <HoverCardContent align="start" avoidCollisions={false}>Details</HoverCardContent>
        </HoverCard>
      </DirectionProvider>
    </div>
  )
}
