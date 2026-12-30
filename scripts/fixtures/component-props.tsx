// Compiled against the installed source with the consumer's strict Fict JSX settings.
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@/components/ui/trace'

export function Disclosure() {
  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger onClick={event => event.currentTarget.focus()}>Details</CollapsibleTrigger>
      <CollapsibleContent forceMount onFocus={event => event.currentTarget.scrollIntoView()} />
    </Collapsible>
  )
}

// @ts-expect-error a mounted content flag is a boolean or accessor
export const invalidMount = <CollapsibleContent forceMount="true" />
// @ts-expect-error a button cannot have an arbitrary type
export const invalidType = <CollapsibleTrigger type="toggle" />

export function Activity() {
  return (
    <TraceCollapsible open={true} onOpenChange={open => void open}>
      <TraceCollapsibleTrigger onClick={event => event.currentTarget.focus()}>Build</TraceCollapsibleTrigger>
      <TraceCollapsibleContent forceMount>Done</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

// @ts-expect-error a controlled trace needs a change handler
export const frozen = <TraceCollapsible open />
// @ts-expect-error the trigger renders its own chevron beside the label
export const extraTrigger = <TraceCollapsibleTrigger asChild />
// @ts-expect-error the trace content supplies its own inner wrapper
export const extraContent = <TraceCollapsibleContent asChild />
