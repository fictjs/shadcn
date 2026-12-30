import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'

function ToggleIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5" /></svg> }

export default function CollapsibleDemoExample() {
  let open = $state(false)
  return (
    <Collapsible open={open} onOpenChange={value => { open = value }} class="flex w-full max-w-[350px] flex-col gap-2">
      <div class="flex items-center justify-between gap-4 px-4"><h4 class="text-sm font-semibold">Order #4189</h4><CollapsibleTrigger asChild><Button variant="ghost" size="icon" class="size-8"><ToggleIcon /><span class="sr-only">Toggle details</span></Button></CollapsibleTrigger></div>
      <div class="flex items-center justify-between rounded-md border px-4 py-2 text-sm"><span class="text-muted-foreground">Status</span><span class="font-medium">Shipped</span></div>
      <CollapsibleContent class="flex flex-col gap-2"><div class="rounded-md border px-4 py-2 text-sm"><p class="font-medium">Shipping address</p><p class="text-muted-foreground">100 Market St, San Francisco</p></div><div class="rounded-md border px-4 py-2 text-sm"><p class="font-medium">Items</p><p class="text-muted-foreground">2x Studio Headphones</p></div></CollapsibleContent>
    </Collapsible>
  )
}
