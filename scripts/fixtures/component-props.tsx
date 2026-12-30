// Compiled against the installed source with the consumer's strict Fict JSX settings.
import { AttachmentTrigger } from '@/components/ui/attachment'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InputGroupButton } from '@/components/ui/input-group'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@/components/ui/trace'
import { TabsList, tabsListVariants } from '@/components/ui/tabs'
import { ToggleGroup } from '@/components/ui/toggle-group'
import { Accordion, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Slider } from '@/components/ui/slider'
import { RadioGroup } from '@/components/ui/radio-group'
import { Toggle } from '@/components/ui/toggle'
import { Avatar, AvatarBadge, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Calendar, RangeCalendar } from '@/components/ui/calendar'
import { DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { AlertDialogAction, AlertDialogContent } from '@/components/ui/alert-dialog'
import { SheetContent, SheetDescription } from '@/components/ui/sheet'
import {
  DropdownMenuTrigger, DropdownMenuContent, DropdownMenuSubTrigger, DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu'
import { ContextMenuContent, ContextMenuSeparator, ContextMenuLabel } from '@/components/ui/context-menu'
import { MenubarTrigger, MenubarSubContent, MenubarShortcut } from '@/components/ui/menubar'

export const keyedAccordion = <Accordion expandedKeys={new Set(['a'])} onExpandedChange={keys => keys.has('a')} />
export const keyedToggle = <ToggleGroup selectedKeys={['a']} onSelectionChange={keys => keys.has('a')} />
// @ts-expect-error Separate the string/array contracts from the key contract.
export const ambiguousKeys = <ToggleGroup selectedKeys={['a']} value={['b']} />
export const singleAccordion = <Accordion type="single" onValueChange={next => next.toUpperCase()} />
export const multipleAccordion = <Accordion multiple defaultValue={['a']} onValueChange={next => next.join(',')} />
export const clearableToggle = <ToggleGroup defaultValue={['top']} onValueChange={next => next.join(',')} />
// @ts-expect-error array and string selection modes cannot be mixed
export const invalidGroup = <ToggleGroup type="single" multiple value={['a']} />
// @ts-expect-error the shorthand takes arrays even with one selected item
export const invalidAccordion = <Accordion value="one" />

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
// @ts-expect-error Controlled expansion needs its change callback.
export const frozenExpansion = <TraceCollapsible isExpanded />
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

export const amount = <Slider value={5} onChange={n => n.toFixed(2)} />
export const endpoints = <Slider defaultValue={[3, 4]} onValueChange={values => values.join(',')} />
// @ts-expect-error Scalar defaults and controlled range values cannot be combined.
export const inconsistentSlider = <Slider defaultValue={5} value={[2]} />
export const radios = <RadioGroup value={() => 'monthly'} onValueChange={value => value.toUpperCase()} />
// @ts-expect-error values in a radio group must be strings
export const invalidChoice = <RadioGroup value={12} />

// @ts-expect-error Selected-state mode emits a boolean.
export const invalidPin = <Toggle isSelected onChange={(event: Event) => event.preventDefault()} />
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

export const dropdown = (
  <>
    <DropdownMenuTrigger onClick={event => event.currentTarget.focus()} />
    <DropdownMenuContent side="inline-end" onEscapeKeyDown={event => event.key} align="start">
      <DropdownMenuSubTrigger inset onPointerEnter={event => event.pointerId} />
      <DropdownMenuSubContent side={() => 'inline-start'} onCloseAutoFocus={event => event.preventDefault()} />
    </DropdownMenuContent>
  </>
)
export const contextActions = (
  <ContextMenuContent alignOffset={3} onPointerDownOutside={event => event.detail.originalEvent.pointerType}>
    <ContextMenuLabel inset onMouseEnter={event => event.currentTarget.focus()} />
    <ContextMenuSeparator onFocus={event => event.currentTarget.focus()} />
  </ContextMenuContent>
)
export const menuActions = (
  <>
    <MenubarTrigger onKeyDown={event => event.key} />
    <MenubarSubContent portalled={false} onEscapeKeyDown={event => event.preventDefault()}>
      <MenubarShortcut onClick={event => event.currentTarget.focus()}>⌘</MenubarShortcut>
    </MenubarSubContent>
  </>
)
// @ts-expect-error alignment is start, center, or end
export const invalidAlign = <ContextMenuContent align="left" />
// @ts-expect-error menu placement offsets are measured in pixels
export const invalidOffset = <DropdownMenuContent sideOffset="1rem" />
// @ts-expect-error the escape callback receives a keyboard event
export const invalidMenuEscape = <MenubarSubContent onEscapeKeyDown={(event: MouseEvent) => event.button} />

export const singleDay = <Calendar onChange={date => date?.getMonth()} />
export const manyDays = <Calendar selectionMode="multiple" onChange={dates => dates.map(date => date.getDate())} />
export const rangeDays = <RangeCalendar onChange={range => range.from?.getDate()} />
// @ts-expect-error single and multiple selections cannot be mixed
export const mixedCalendar = <Calendar mode="single" selectionMode="multiple" />
// @ts-expect-error multiple selection requires an array
export const scalarCalendar = <Calendar selectionMode="multiple" value={new Date()} />

export const groupActions = (
  <>
    <InputGroupButton onClick={event => event.currentTarget.form?.requestSubmit()}
      onPress={event => event.currentTarget.focus()} />
    <InputGroupButton asChild onClick={event => event.currentTarget.focus()}><a href="/file">File</a></InputGroupButton>
    <InputGroupButton render={<a href="/settings" />} onPress={event => event.currentTarget.focus()}>Settings</InputGroupButton>
  </>
)
// @ts-expect-error A plain group action still has a native button target.
export const invalidGroupButton = <InputGroupButton onClick={event => event.currentTarget.href} />

// Overload order must preserve contextual typing in both rendering modes.
export const callbackHosts = (
  <>
    <Button ref={node => node?.form?.reset()} onClick={event => event.currentTarget.form?.reset()} />
    <Button render={attrs => <a {...attrs} href="#file" />} ref={node => node?.focus()} />
    <InputGroupButton render={attrs => <span {...attrs} />} onPress={event => event.currentTarget.focus()} />
    <Badge render={attrs => <a {...attrs} href="#badge" />} ref={node => node?.focus()} />
    <AttachmentTrigger ref={node => node?.form?.reset()} />
    <AttachmentTrigger render={attrs => <a {...attrs} href="#asset" />} ref={node => node?.focus()} />
  </>
)
