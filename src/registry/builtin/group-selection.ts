// Radix passes a string when type="single". Base UI uses arrays in both
// modes and makes a single selection clearable by default.
export function groupSelection(group: 'Accordion' | 'ToggleGroup') {
  return `type SelectionProps = (NativeProps & { multiple?: never }) | (
  Omit<Extract<NativeProps, { type: 'multiple' }>, 'type'> & { type?: never; multiple?: boolean }
)

function first(values: string[] | undefined | (() => string[] | undefined)) {
  const current = typeof values === 'function' ? values() : values
  return current === undefined ? undefined : current[0] ?? ''
}

function selection(props: SelectionProps) {
  if (props.type === 'single') {
    return {
      type: 'single' as const,
      get value() { return props.value },
      get defaultValue() { return props.defaultValue },
      get onValueChange() { return props.onValueChange },
    }
  }
  if (props.type === 'multiple' || props.multiple) {
    return {
      type: 'multiple' as const,
      get value() { return props.value },
      get defaultValue() { return props.defaultValue },
      get onValueChange() { return props.onValueChange },
    }
  }
  return {
    type: 'single' as const,${group === 'Accordion' ? '\n    collapsible: true,' : ''}
    value: () => first(props.value),
    defaultValue: () => first(props.defaultValue),
    onValueChange: (next: string) => props.onValueChange?.(next === '' ? [] : [next]),
  }
}`
}
