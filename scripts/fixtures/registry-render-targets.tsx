import { createSignal } from 'fict/advanced'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BreadcrumbLink } from '@/components/ui/breadcrumb'
import { ButtonGroupText } from '@/components/ui/button-group'
import { Label } from '@/components/ui/label'
import { Item, ItemTitle } from '@/components/ui/item'
import { Attachment, AttachmentTrigger } from '@/components/ui/attachment'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@/components/ui/trace'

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
      <Attachment>
        <AttachmentTrigger render={<a href="#asset" aria-label="Read file" />} />
        Project notes
      </Attachment>
      <Bubble><BubbleContent render={<a href="#reply" />}>Reply {count()}</BubbleContent></Bubble>
      <Marker render={<button type="button" onClick={() => count(count() + 1)} />}>
        <MarkerContent>Show replies</MarkerContent>
      </Marker>
      <Collapsible render={<section aria-label="Options" />}>
        <CollapsibleTrigger render={<Button />}>Details</CollapsibleTrigger>
        <CollapsibleContent render={<p />}>Help text</CollapsibleContent>
      </Collapsible>
      <TraceCollapsible render={<article />}>
        <TraceCollapsibleTrigger render={<Button />}>Investigate</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Completed</TraceCollapsibleContent>
      </TraceCollapsible>
      <Collapsible>
        <CollapsibleTrigger asChild><Button>Notes</Button></CollapsibleTrigger>
        <CollapsibleContent asChild keepMounted>
          <section><input aria-label="Draft" /></section>
        </CollapsibleContent>
      </Collapsible>
      <Button render={undefined} type="button">Default host</Button>
      <Badge render={null}>Default badge</Badge>
      <Attachment><AttachmentTrigger aria-label="Default trigger" render={undefined} /></Attachment>
      <output>{log()}</output>
    </div>
  )
}
