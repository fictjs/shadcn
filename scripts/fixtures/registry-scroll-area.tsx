import { $state } from 'fict'
import { ScrollArea, ScrollAreaViewport, ScrollBar } from '@/components/ui/scroll-area'

export default function ScrollAreaFixture() {
  let count = $state(12)
  return (
    <div>
      <button onClick={() => { count += 3 }}>Add rows</button>
      <ScrollArea id="simple" type="always" class="h-36 w-64">
        <div>{Array.from({ length: count }, (_, i) => <p key={i} class="h-10">Row {i}</p>)}</div>
      </ScrollArea>
      <ScrollArea id="explicit" type="always" class="h-36 w-64">
        <ScrollAreaViewport><div class="h-6 w-[750px]">Horizontal</div></ScrollAreaViewport>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <ScrollArea id="combined" type="always" class="h-36 w-64">
        <div class="h-[540px] w-[840px]">Both axes</div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
