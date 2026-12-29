import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Markdown } from '@/components/ui/markdown'

export default function BubbleMarkdownExample() {
  return (
    <Bubble variant="muted" class="max-w-md">
      <BubbleContent>
        <Markdown value={'**Today**\n\n- Review the `Button` API\n- Share the [guide](https://fictjs.com)'} />
      </BubbleContent>
    </Bubble>
  )
}
