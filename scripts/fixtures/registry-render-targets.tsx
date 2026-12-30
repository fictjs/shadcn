import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BreadcrumbLink } from '@/components/ui/breadcrumb'
import { ButtonGroupText } from '@/components/ui/button-group'
import { Label } from '@/components/ui/label'
import { Item, ItemTitle } from '@/components/ui/item'

export default function RenderTargets() {
  const count = createSignal(0)
  const locked = createSignal(false)
  const log = createSignal('')
  return (
    <div class="grid gap-4 p-8">
      <Button render={<span class="original" onClick={() => log(log() + 'host')} />}
        nativeButton={false} disabled={locked()} class="outer"
        onClick={() => { log(log() + 'button'); count(count() + 1) }}>
        Count {count()}
      </Button>
      <Button render={<button type="button" />} onClick={() => locked(!locked())}>
        {locked() ? 'Enable' : 'Disable'}
      </Button>
      <Button render={<a href={'#item-' + count()} />} nativeButton={false}>Open {count()}</Button>
      <Badge render={<a href="#releases" />}>Release {count()}</Badge>
      <BreadcrumbLink render={<a href="#start">Home</a>} />
      <ButtonGroupText render={<Label htmlFor="query" />}>Search</ButtonGroupText>
      <input id="query" />
      <Item variant="outline" render={<a href="#guide" />}><ItemTitle>Guide</ItemTitle></Item>
      <output>{log()}</output>
    </div>
  )
}
