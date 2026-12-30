# @fictjs/shadcn-primitives

Unstyled Fict components. Build both ESM and CommonJS entry points with
`pnpm build:primitives` from the repository root. The CLI embeds these same
sources in the owning registry entry, so an offline install does not require
a separate package download.

## Message scroller

Import `MessageScroller` from `@fictjs/shadcn-primitives/message-scroller`.
Place a `Root`, `Viewport`, `Content` and vertically ordered `Item` elements
inside `Provider`. Give the viewport a bounded height and vertical overflow.
Use stable, unique `messageId` values for visibility, jumps and prepend
preservation. Mark the first message in each turn with `scrollAnchor`.

```tsx
import { MessageScroller as Chat } from '@fictjs/shadcn-primitives/message-scroller'

export function Transcript(props: { rows: { id: string; text: string; fromUser: boolean }[] }) {
  return (
    <Chat.Provider autoScroll>
      <Chat.Root>
        <Chat.Viewport style={{ height: '20rem', overflowY: 'auto' }}>
          <Chat.Content>
            {props.rows.map(row => (
              <Chat.Item key={row.id} messageId={row.id} scrollAnchor={row.fromUser}>
                {row.text}
              </Chat.Item>
            ))}
          </Chat.Content>
        </Chat.Viewport>
      </Chat.Root>
    </Chat.Provider>
  )
}
```

`defaultScrollPosition` defaults to `end`. Set it to `start` or `last-anchor`
to restore a different initial view. With `autoScroll` enabled, the viewport
follows replies until the reader leaves the end. `scrollEdgeThreshold`,
`scrollPreviousItemPeek` and `scrollMargin` are in CSS pixels.

Inside the provider, `useMessageScroller()` exposes `scrollToMessage(id, options)`,
`scrollToStart(options)` and `scrollToEnd(options)`. Missing message targets are
queued and return false. Read the properties of `useMessageScrollerScrollable()`
and `useMessageScrollerVisibility()` inside bindings to subscribe to edge and
visibility changes. Each provider owns its listeners and observers.

### Message animations

The `@fictjs/shadcn-primitives/message-animations` entry exports
`MESSAGE_ANIMATIONS`, `MessageAnimationId`, `MessageAnimationPreset` and
`animateMessage`. The installed `message-scroller` re-exports the same API.
Apply `animateMessage(element, 'spring-bounce')` to an inner element from
a mount ref. Keep the measured item outside the animation. The seven presets
use the Web Animations API, including sampled spring curves for Pop and
Spring Bounce. Use the third argument `'exit'` to play the outgoing transition
before removing content. The result is a native `Animation` or `undefined`
when the target is missing, motion is reduced or playback is unsupported.

## Questionnaire

Import `Questionnaire` from `@fictjs/shadcn-primitives/questionnaire` and render
its `Root` as a form. Give each `Item` a unique `name` and include a `Title`.
For deterministic first-paint progress and shortcuts in SSR, supply the same
ordered item and choice definitions in `items`. Otherwise mounted fields and
choices determine the order. Use `item` with `onItemChange` for controlled
navigation or `defaultItem` for an initial step.

Compose each `Choice` with a `ChoiceInput`, a `ChoiceLabel` and optionally a
`ChoiceShortcut`. Enable `shortcuts="letters"` or `shortcuts="numbers"` on the
form. An `Input` accepts freeform answers. Use `multiple` to combine them with
fixed choices. Only selected, enabled answers appear in native `FormData`.
Optional items can be explicitly skipped. Use `Previous`, `Skip`, `Next` and
`Submit` to navigate, and a native reset button to restore defaults.

```tsx
import { Questionnaire as Survey } from '@fictjs/shadcn-primitives/questionnaire'

export function Schedule(props: { save: (values: FormData) => void }) {
  const choices = [{ value: 'Daily' }, { value: 'Weekly' }]
  return (
    <Survey.Root items={[{ name: 'frequency', choices, required: true }]} shortcuts="letters"
      onSubmit={event => {
        event.preventDefault()
        props.save(new FormData(event.currentTarget))
      }}>
      <Survey.Item name="frequency" required>
        <Survey.Title>How often should we send updates?</Survey.Title>
        <Survey.Choices>
          {choices.map(option => (
            <Survey.Choice key={option.value} value={option.value}>
              <Survey.ChoiceInput />
              <Survey.ChoiceLabel>{option.value}</Survey.ChoiceLabel>
              <Survey.ChoiceShortcut />
            </Survey.Choice>
          ))}
        </Survey.Choices>
      </Survey.Item>
      <Survey.Submit>Save</Survey.Submit>
    </Survey.Root>
  )
}
```

## Combobox

`createCombobox<T>(options)` from `@fictjs/shadcn-primitives/combobox` manages
single or multiple selections, search, highlight movement and resets. Call it
once in a Fict component. Register options with stable IDs and dispose the
returned unregister callbacks when the options leave the tree. For objects,
set `itemToStringLabel` for display, `itemToStringValue` for native form values
and optionally `isItemEqualToValue` for custom equality. Controlled accessors
remain authoritative when a parent rejects an edit.

## Nested portals

`@fictjs/shadcn-primitives/overlay-branches` scopes outside interactions to a
logical parent. Call `useOverlayBranch()` once in the parent panel. Pass
`branch.descendants` to `OverlayOwners.Provider` around its children and
`branch.owners` to `data-overlay-owners` on its own DOM node. Wrap each
outside listener in `branch.guard(listener)`. A child panel without an
outside listener can set `data-overlay-owners` to `useOverlayOwners()`.

The guard checks the original event target and composed path. Focus and
pointer events in a child portal stay inside the parent. Other overlays
keep their own dismissal behavior. Escape remains under the control of
the layer that owns keyboard focus.

For a trigger that wraps a button and its matching panel, call
`splitOverlayTrigger(children, Panel)`. It returns the host, panel options
and panel content for a direct pair, or `undefined` for ordinary trigger
children. It reads marked JSX bindings and leaves user callbacks untouched.
An enclosing form follows the panel so its fields keep a form owner.

## Carousel

`createCarouselController()` from `@fictjs/shadcn-primitives/carousel` provides
one-based page navigation, progress and rotation controls outside the carousel.
Pass it to the styled component as `controller`. Before mount or after disposal
`getPageCount()` returns `null` and navigation returns `false`. The existing
`setApi` interface uses zero-based Embla snap indexes.

## Calendar

Import `calendarSystem`, `selectDay`, `dayState` and `matchesDate` from
`@fictjs/shadcn-primitives/calendar`. The system uses the locale's calendar
for month boundaries, dropdowns and keyboard navigation. Call `system.isWeekend(day)`
for the locale's weekend days, independent of the first column. Inputs and outputs
are local JavaScript dates. A date-only ISO string represents a local day.
Single, multiple and range selection support disabled dates and predicates.
For a range, `min` and `max` count nights, including across daylight-saving
transitions. Set `excludeDisabled` to restart a range that crosses a disabled day.
`isDateUnavailable` prevents selection of a booked day. Ranges restart on
crossing a booked day unless `allowsNonContiguousRanges` is set. That option
keeps the two endpoints and leaves gaps for unavailable dates in the grid.

## Toast manager

`createToastManager()` and `createToaster()` from
`@fictjs/shadcn-primitives/toast` create an isolated callable queue. Show a
message with `queue('Saved')` or `queue.add({ title: 'Saved' })`. Pass a stable
`id` to replace an item or update its fields with `queue.update(id, options)`.
Use `queue.promise(task, messages)` for loading, success and error states.
Dismissed or replaced tasks cannot overwrite newer notifications.

Read a snapshot with `queue.toasts()`. The callback passed to `subscribe` runs
on changes and the returned function unsubscribes. Use `pause` and `resume`
with a reason to keep hover and focus pauses independent. Call `dispose` when
the owner is destroyed. The styled provider handles disposal of its own queue.

## Other entry points

Each import below is relative to `@fictjs/shadcn-primitives`.

| Entry | Usage |
| --- | --- |
| `/command` | Register options with `createCommand().register` and call the returned cleanup when an option unmounts. Use `setQuery` to filter and `activeId()` for the highlighted option. |
| `/drawer` | Call `resolveDrawerDrag(options, distance, elapsed)` with pixels and milliseconds. Positive distance moves toward the closing edge. A `null` result requests dismissal. |
| `/qr-code` | Render `QRCode` with `value` and a descriptive `title`. The SVG includes a four-module quiet zone. |
| `/render-element` | Use `renderChild(render, () => props.children)` for a slotted element or a callback that forwards the attributes and live label. Use `renderElement(tag, props, state)` to render a default element, slot a supplied node or let a callback use the host props and state. |
| `/resizable` | Use `createPanelGroup` for panel registration and resizing. Save and restore percentages with `api.getLayout()` and `api.setLayout(layout)`. |
| `/sortable` | Supply visible row IDs and `onMove` to `useSortable`. Pass the same IDs to `moveItem` to preserve the positions of filtered rows. |
