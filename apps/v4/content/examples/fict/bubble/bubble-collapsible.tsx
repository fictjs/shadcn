import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

export default function BubbleCollapsibleExample() {
  return (
    <Bubble variant="muted" class="max-w-sm">
      <BubbleContent>
        <Collapsible>
          <p>The release is ready for review.</p>
          <CollapsibleContent>Type checks, build and browser tests all passed.</CollapsibleContent>
          <CollapsibleTrigger asChild>
            <Button variant="link" class="px-0" size="sm">Toggle details</Button>
          </CollapsibleTrigger>
        </Collapsible>
      </BubbleContent>
    </Bubble>
  )
}
