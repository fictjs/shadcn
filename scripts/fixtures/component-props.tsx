// Compiled against the installed source with the consumer's strict Fict JSX settings.
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@/components/ui/trace'
import { TabsList, tabsListVariants } from '@/components/ui/tabs'
import { AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { RadioGroup } from '@/components/ui/radio-group'
import { Toggle } from '@/components/ui/toggle'
import { Avatar, AvatarBadge, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { AlertDialogAction, AlertDialogContent } from '@/components/ui/alert-dialog'
import { SheetContent, SheetDescription } from '@/components/ui/sheet'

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

export const tabsClass = tabsListVariants({ variant: 'line', className: 'max-w-sm' })
export const tabs = <TabsList variant="line" loop={() => false} onKeyDown={event => event.currentTarget.focus()} />
// @ts-expect-error loop controls wrapping and takes a boolean or accessor
export const invalidLoop = <TabsList loop="yes" />

export const question = <AccordionTrigger onClick={event => event.currentTarget.focus()}>When?</AccordionTrigger>
export const details = <AccordionContent forceMount={() => true} onFocus={event => event.currentTarget.scrollIntoView()} />
// @ts-expect-error AccordionContent cannot mount conditionally on a string
export const invalidPanel = <AccordionContent forceMount="always" />

export const radios = <RadioGroup value={() => 'monthly'} onValueChange={value => value.toUpperCase()} />
// @ts-expect-error values in a radio group must be strings
export const invalidChoice = <RadioGroup value={12} />

export const pin = <Toggle onPressedChange={pressed => pressed.valueOf()} pressed={() => true}>Pin</Toggle>
// @ts-expect-error a toggle reports boolean state
export const invalidToggle = <Toggle onPressedChange={(value: string) => value} />

export const users = (
  <AvatarGroup onFocus={event => event.currentTarget.focus()}>
    <Avatar size="sm" onClick={event => event.currentTarget.focus()}>
      <AvatarBadge ref={node => { node?.scrollIntoView() }} />
    </Avatar>
    <AvatarGroupCount onClick={event => event.currentTarget.focus()}>+3</AvatarGroupCount>
  </AvatarGroup>
)
// @ts-expect-error the image source belongs on AvatarImage
export const invalidAvatar = <Avatar src="/avatar.png" />

export const divider = <Separator orientation={() => 'vertical'} onFocus={event => event.currentTarget.focus()} />
// @ts-expect-error href belongs on the anchor inside a slotted divider
export const invalidDivider = <Separator href="/profile" />

export const ownedDialog = (
  <DialogContent onEscapeKeyDown={event => event.key} onOpenAutoFocus={event => event.preventDefault()}>
    <DialogTitle onClick={event => event.currentTarget.focus()}>Draft</DialogTitle>
    <DialogFooter showCloseButton onKeyDown={event => event.currentTarget.focus()} />
  </DialogContent>
)
export const decision = (
  <AlertDialogContent size="sm" onCloseAutoFocus={event => event.preventDefault()}>
    <AlertDialogAction onClick={event => event.currentTarget.focus()}>Approve</AlertDialogAction>
  </AlertDialogContent>
)
export const panel = (
  <SheetContent onPointerDownOutside={event => event.detail.originalEvent.pointerId}>
    <SheetDescription onFocus={event => event.currentTarget.focus()}>Edit</SheetDescription>
  </SheetContent>
)
// @ts-expect-error alert dialogs require an explicit decision
export const outsideAlert = <AlertDialogContent onPointerDownOutside={() => {}} />
// @ts-expect-error skip the escape shortcut by preventing the event
export const invalidEscape = <DialogContent onEscapeKeyDown={true} />
// @ts-expect-error a sheet receives a focus event for outside focus
export const invalidOutside = <SheetContent onFocusOutside={(event: MouseEvent) => event.button} />
