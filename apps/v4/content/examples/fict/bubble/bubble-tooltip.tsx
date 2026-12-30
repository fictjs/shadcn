import { Bubble, BubbleContent, BubbleReactions } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { CheckIcon } from '@/lib/component-icons'

export default function BubbleTooltipExample() {
  return (
    <TooltipProvider delayDuration={0}>
      <div class="grid w-full max-w-sm gap-4">
        <Bubble variant="muted">
          <BubbleContent>Are we ready for the review?</BubbleContent>
        </Bubble>
        <Bubble align="end" class="mb-5">
          <BubbleContent>Everything is ready for tomorrow.</BubbleContent>
          <BubbleReactions>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button aria-label="Read receipt" size="icon-xs" variant="ghost">
                  <CheckIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Read today at 4:32 PM</TooltipContent>
            </Tooltip>
          </BubbleReactions>
        </Bubble>
      </div>
    </TooltipProvider>
  )
}
