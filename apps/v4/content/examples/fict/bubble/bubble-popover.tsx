import { Bubble, BubbleContent, BubbleReactions } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { InfoIcon } from '@/lib/component-icons'

export default function BubblePopoverExample() {
  return (
    <div class="grid w-full max-w-sm gap-4">
      <Bubble align="end" variant="muted">
        <BubbleContent>Run the build script.</BubbleContent>
      </Bubble>
      <Bubble variant="destructive" class="mb-6">
        <BubbleContent>The build failed.</BubbleContent>
        <BubbleReactions>
          <Popover>
            <PopoverTrigger asChild>
              <Button size="xs" variant="ghost">
                <InfoIcon />
                Details
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>Missing dependency</PopoverTitle>
                <PopoverDescription>
                  The build exited with code 1. Run pnpm install before retrying the build.
                </PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
        </BubbleReactions>
      </Bubble>
    </div>
  )
}
