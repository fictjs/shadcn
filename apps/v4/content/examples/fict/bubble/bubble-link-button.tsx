import { $state } from 'fict'
import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble'

export default function BubbleLinkButtonExample() {
  let saved = $state(false)
  return (
    <BubbleGroup class="w-full max-w-sm">
      <Bubble variant="outline">
        <BubbleContent asChild><a href="https://fictjs.com" class="underline">View the guide ↗</a></BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent asChild>
          <button type="button" aria-pressed={saved} onClick={() => { saved = !saved }}>
            {saved ? 'Saved' : 'Save for later'}
          </button>
        </BubbleContent>
      </Bubble>
    </BubbleGroup>
  )
}
