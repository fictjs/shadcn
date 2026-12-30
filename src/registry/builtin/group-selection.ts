// Radix uses a string in single mode, Base UI uses arrays in both modes,
// and the Aria groups expose sets of expanded or selected keys.
export function groupSelection(group: 'Accordion' | 'ToggleGroup') {
  const accordion = group === 'Accordion'
  const keys = accordion ? 'expandedKeys' : 'selectedKeys'
  const defaults = accordion ? 'defaultExpandedKeys' : 'defaultSelectedKeys'
  const change = accordion ? 'onExpandedChange' : 'onSelectionChange'
  const multi = accordion ? 'props.allowsMultipleExpanded' : "props.selectionMode === 'multiple'"
  return `type Keys = Iterable<string> | undefined
type KeyProps = {
  ${accordion ? 'allowsMultipleExpanded?: boolean' : "selectionMode?: 'single' | 'multiple'"}
  ${keys}?: Keys | (() => Keys)
  ${defaults}?: Keys | (() => Keys)
  ${change}?: (keys: Set<string>) => void
}
type ArrayProps = Omit<Extract<NativeProps, { type: 'multiple' }>, 'type'>
type SelectionProps = { isDisabled?: NativeProps['disabled'] } & (
  | (((NativeProps & { multiple?: never }) | (ArrayProps & { type?: never; multiple?: boolean })) & { [K in keyof KeyProps]?: never })
  | (Omit<ArrayProps, 'value' | 'defaultValue' | 'onValueChange' | keyof KeyProps> & KeyProps & {
      type?: never
      multiple?: never
      value?: never
      defaultValue?: never
      onValueChange?: never
    })
)
type KeyedItem = { value: string; id?: string } | { id: string; value?: string }

function list(values: Keys | (() => Keys)) {
  const current = typeof values === 'function' ? values() : values
  return current === undefined ? undefined : typeof current === 'string' ? [current] : Array.from(current)
}

function first(values: Keys | (() => Keys)) {
  const current = list(values)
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
  if (${multi}) {
    return {
      type: 'multiple' as const,
      value: () => list(props.${keys}),
      defaultValue: () => list(props.${defaults}),
      onValueChange: (next: string[]) => props.${change}?.(new Set(next)),
    }
  }
  return {
    type: 'single' as const,${accordion ? '\n    collapsible: true,' : ''}
    value: () => first(props.value ?? props.${keys}),
    defaultValue: () => first(props.defaultValue ?? props.${defaults}),
    onValueChange: (next: string) => {
      const values = next === '' ? [] : [next]
      props.onValueChange?.(values)
      props.${change}?.(new Set(values))
    },
  }
}`
}
