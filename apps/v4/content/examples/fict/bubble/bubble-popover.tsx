import { Bubble, BubbleContent, BubbleReactions } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'

export default function BubblePopoverExample() {
  return (
    <Bubble variant="destructive" class="mb-6">
      <BubbleContent>The build failed.</BubbleContent>
      <BubbleReactions>
        <Popover>
          <PopoverTrigger asChild><Button size="xs" variant="ghost">Details</Button></PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Missing dependency</PopoverTitle>
              <PopoverDescription>Run pnpm install before retrying the build.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      </BubbleReactions>
    </Bubble>
  )
}
