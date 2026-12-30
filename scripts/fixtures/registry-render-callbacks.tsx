import { createSignal } from 'fict/advanced'
import { Attachment, AttachmentTrigger } from '@/components/ui/attachment'
import { Badge } from '@/components/ui/badge'
import { BreadcrumbLink } from '@/components/ui/breadcrumb'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Marker, MarkerContent } from '@/components/ui/marker'

type Attributes = Record<string, unknown>
const link = (props: Attributes) => <a {...props} href="#link" />
const breadcrumb = (props: Attributes) => 'href' in props ? <a {...props} /> : <span {...props} />
const download = (props: Attributes) => <a {...props} href="#file" aria-label="Download" />
const native = (props: Attributes) => <button {...props} type="button" />
const trigger = (props: Attributes) => <Button {...props} />
const panel = (props: Attributes) => <section {...props} />

export default function RenderCallbacks() {
  const count = createSignal(0)
  const increment = () => count(count() + 1)
  const mark = (props: Attributes) => <button {...props} type="button" onClick={increment} />
  let control: HTMLElement | null = null
  return (
    <div>
      <Badge render={link}>Open {count()}</Badge>
      <BreadcrumbLink href="#docs" render={breadcrumb}>Docs</BreadcrumbLink>
      <Bubble><BubbleContent render={link}>Reply {count()}</BubbleContent></Bubble>
      <Attachment><AttachmentTrigger render={download} />File</Attachment>
      <Marker render={mark}><MarkerContent>Count</MarkerContent></Marker>
      <Button render={native} onPress={increment} ref={node => { control = node }}>
        Increment {count()}
      </Button>
      <button type="button" onClick={() => control?.focus()}>Focus button</button>
      <Collapsible>
        <CollapsibleTrigger render={trigger}>Details</CollapsibleTrigger>
        <CollapsibleContent render={panel}>Expanded {count()}</CollapsibleContent>
      </Collapsible>
    </div>
  )
}
