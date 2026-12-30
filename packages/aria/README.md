# @fictjs/shadcn-aria

Manage selection with stable string or numeric keys in Fict. Call `createKeySelection` once inside a component or Fict root. Keep keyboard navigation and accessibility attributes on the controls.

```tsx
import { createKeySelection } from '@fictjs/shadcn-aria'

export function Filters() {
  const keys = ['Open', 'Assigned', 'Archived']
  const filters = createKeySelection<string>({
    selectionMode: 'multiple',
    keys,
    defaultSelectedKeys: ['Open'],
    disabledKeys: ['Archived'],
  })
  return (
    <div role="group" aria-label="Filters">
      {keys.map(key => (
        <button
          type="button"
          key={key}
          disabled={filters.isDisabled(key)}
          aria-pressed={filters.has(key)}
          onClick={event => filters.toggle(key, event.shiftKey)}
        >{key}</button>
      ))}
    </div>
  )
}
```

- `selectionMode` defaults to `single`. Use `none` for a read-only collection or `multiple` to toggle independent keys.
- `selectedKeys` accepts an iterable, `'all'` or a live accessor. In controlled mode, apply changes from `onSelectionChange` in the parent. For uncontrolled selection, supply `defaultSelectedKeys`.
- `selectedKeys()` returns a snapshot. Changes to the returned set never change the model. `has(key)` reads the current selection without copying it.
- Provide `keys` in display order for `selectAll()` or Shift ranges. Use a getter or accessor when that order changes. `toggle(key, true)` selects a range from the previous key and skips disabled keys. `'all'` includes newly added enabled items. Removing one item converts the selection to an explicit set.
- `disallowEmptySelection` prevents clearing the last item. Mutating methods return whether a change was requested.
