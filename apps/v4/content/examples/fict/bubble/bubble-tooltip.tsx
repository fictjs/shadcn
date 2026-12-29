import { Bubble, BubbleContent, BubbleReactions } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

export default function BubbleTooltipExample() {
  return (
    <TooltipProvider>
      <Bubble align="end" class="mb-5">
        <BubbleContent>Everything is ready for tomorrow.</BubbleContent>
        <BubbleReactions>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button aria-label="Read receipt" size="icon-xs" variant="ghost">✓</Button>
            </TooltipTrigger>
            <TooltipContent>Read today at 4:32 PM</TooltipContent>
          </Tooltip>
        </BubbleReactions>
      </Bubble>
    </TooltipProvider>
  )
}
