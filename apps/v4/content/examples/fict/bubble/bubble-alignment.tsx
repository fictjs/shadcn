import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble'

export default function BubbleAlignmentExample() {
  return (
    <BubbleGroup class="w-full max-w-sm">
      <Bubble align="start" variant="muted"><BubbleContent>Have you seen the proposal?</BubbleContent></Bubble>
      <Bubble align="end"><BubbleContent>Yes, I'll send a few notes.</BubbleContent></Bubble>
    </BubbleGroup>
  )
}
