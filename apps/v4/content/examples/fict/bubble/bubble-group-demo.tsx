import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble'

export default function BubbleGroupDemoExample() {
  return (
    <BubbleGroup class="w-full max-w-sm">
      <Bubble variant="outline"><BubbleContent>Just pushed an update.</BubbleContent></Bubble>
      <Bubble variant="outline"><BubbleContent>Try the keyboard shortcuts.</BubbleContent></Bubble>
      <Bubble align="end"><BubbleContent>On it!</BubbleContent></Bubble>
      <Bubble align="end"><BubbleContent>They work on mobile too.</BubbleContent></Bubble>
    </BubbleGroup>
  )
}
