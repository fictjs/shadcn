// A DOM change listener and the Aria selection callback have the same
// name. Only switch contracts when a selected-state prop is supplied.
export function booleanSelection(component: 'Checkbox' | 'Switch' | 'Toggle') {
  const change = component === 'Toggle' ? 'onPressedChange' : 'onCheckedChange'
  return `type Selected = boolean | (() => boolean | undefined)
type SelectedProps = Omit<NativeProps, 'onChange'> & {
  isSelected?: Selected
  defaultSelected?: Selected
  onChange?: (selected: boolean) => void
} & ({ isSelected: Selected } | { defaultSelected: Selected })
type NativeSelectionProps = NativeProps & { isSelected?: never; defaultSelected?: never }
type SelectionProps = NativeSelectionProps | SelectedProps

function selectionEvents(props: SelectionProps) {
  if (props.isSelected !== undefined || props.defaultSelected !== undefined) {
    return {
      ${change}: (selected: boolean${component === 'Checkbox' ? " | 'indeterminate'" : ''}) => {
        if (props.${change}) props.${change}(selected)
        else props.onChange?.(selected === true)
      },
    }
  }
  return {
    get onChange() { return props.onChange },
    get ${change}() { return props.${change} },
  }
}`
}
