import { $state } from 'fict'
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@/components/ui/bubble'

export default function BubbleReactionsExample() {
  let liked = $state(false)
  return (
    <BubbleGroup class="w-full max-w-sm gap-10 py-6">
      <Bubble variant="muted">
        <BubbleContent>We shipped the new editor!</BubbleContent>
        <BubbleReactions align="start">
          <button type="button" aria-label="Celebrate" aria-pressed={liked} onClick={() => { liked = !liked }}>
            🎉 {liked ? 4 : 3}
          </button>
        </BubbleReactions>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Congratulations, everyone!</BubbleContent>
        <BubbleReactions side="top" align="end">❤️ 2</BubbleReactions>
      </Bubble>
    </BubbleGroup>
  )
}
