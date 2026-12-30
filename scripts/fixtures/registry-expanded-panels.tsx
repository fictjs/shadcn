import { createSignal } from 'fict/advanced'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@/components/ui/trace'

export default function ExpandedPanels() {
  const expanded = createSignal(false)
  return (
    <div>
      <Collapsible isExpanded={expanded} onExpandedChange={open => expanded(open)}>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Info</CollapsibleContent>
      </Collapsible>
      <TraceCollapsible isExpanded={expanded()} onExpandedChange={open => expanded(open)}>
        <TraceCollapsibleTrigger>Trace details</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Completed</TraceCollapsibleContent>
      </TraceCollapsible>
      <Collapsible isDisabled defaultExpanded>
        <CollapsibleTrigger>Locked</CollapsibleTrigger>
        <CollapsibleContent>Persistent</CollapsibleContent>
      </Collapsible>
      <TraceCollapsible defaultExpanded>
        <TraceCollapsibleTrigger>Build</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>Logs</TraceCollapsibleContent>
      </TraceCollapsible>
    </div>
  )
}
