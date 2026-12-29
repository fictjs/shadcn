import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@/components/ui/bubble'

export default function BubbleDemo() {
  return (
    <BubbleGroup class="w-full max-w-sm gap-4 pb-4">
      <Bubble variant="muted"><BubbleContent>Did the new icons make it in?</BubbleContent></Bubble>
      <Bubble align="end">
        <BubbleContent>Yes, including the high contrast set.</BubbleContent>
        <BubbleReactions>👍 2</BubbleReactions>
      </Bubble>
    </BubbleGroup>
  )
}
