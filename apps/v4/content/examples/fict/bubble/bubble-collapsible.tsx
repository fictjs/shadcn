import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ChevronDownIcon } from '@/lib/component-icons'

export default function BubbleCollapsibleExample() {
  return (
    <div class="grid w-full max-w-sm gap-4">
      <Bubble variant="muted">
        <BubbleContent>How did the accessibility review go?</BubbleContent>
      </Bubble>
      <Bubble align="end" variant="muted">
        <BubbleContent>
          <Collapsible>
            <p>We updated the keyboard focus indicators for dark mode.</p>
            <CollapsibleContent>
              Type checks, build and browser tests all passed. The release is ready for a second review.
            </CollapsibleContent>
            <CollapsibleTrigger asChild>
              <Button variant="link" class="group px-0" size="sm">
                Toggle details
                <ChevronDownIcon class="transition-transform group-aria-expanded:rotate-180" />
              </Button>
            </CollapsibleTrigger>
          </Collapsible>
        </BubbleContent>
      </Bubble>
    </div>
  )
}
