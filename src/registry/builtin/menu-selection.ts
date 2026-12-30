// Both menus share the same selection behavior. An explicit group owns
// its keys. A submenu starts a separate collection even when portalled.
type Menu = 'DropdownMenu' | 'ContextMenu'

export const choiceKeys = 'selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, disabledKeys, disallowEmptySelection'

export const menuChoices = `type MenuChoices = Omit<KeySelectionOptions<string>, 'keys'>

function createChoices(read: () => MenuChoices) {
  const members = new Set<() => string | undefined>()
  const selection = createKeySelection<string>({
    get selectionMode() { return read().selectionMode ?? 'none' },
    get defaultSelectedKeys() { return read().defaultSelectedKeys },
    get selectedKeys() { return read().selectedKeys },
    get disabledKeys() { return read().disabledKeys },
    get disallowEmptySelection() { return read().disallowEmptySelection },
    onSelectionChange: next => read().onSelectionChange?.(next),
    keys: () => Array.from(members, key => key()).filter(key => key != null),
  })
  return { selection, members }
}

const Choices = createContext<ReturnType<typeof createChoices> | null>(null)

function useChoices(read: () => MenuChoices, inherit = false) {
  const parent = useContext(Choices)
  // The provider owns the model for its lifetime. The mode and key sets
  // themselves are read lazily by the model.
  return untrack(() => 'selectionMode' in read() ? createChoices(read) : inherit ? parent : null)
}

type ChoiceItem = { id?: string; disabled?: boolean | (() => boolean | undefined); isDisabled?: boolean }

function useChoice(read: () => ChoiceItem) {
  const collection = useContext(Choices)
  const mode = () => read().id == null ? 'none' : collection?.selection.mode() ?? 'none'
  const disabled = () => {
    const { disabled, isDisabled, id } = read()
    return isDisabled || (typeof disabled === 'function' ? disabled() : disabled) ||
      (id != null && collection?.selection.isDisabled(id))
  }
  const checked = () => mode() === 'none' ? undefined : collection?.selection.has(read().id!)
  if (collection) {
    const key = () => disabled() ? undefined : read().id
    collection.members.add(key)
    onDestroy(() => { collection.members.delete(key) })
  }
  return {
    mode, disabled, checked,
    role: () => mode() === 'single' ? 'menuitemradio' : mode() === 'multiple' ? 'menuitemcheckbox' : 'menuitem',
    toggle() {
      const id = read().id
      if (!disabled() && id != null) collection?.selection.toggle(id)
    },
  }
}`

export function menuChoiceGroup(menu: Menu, slot: string) {
  return `export function ${menu}Group(props: Omit<Parameters<typeof ${menu}Primitive.Group>[0], 'onSelectionChange'> & MenuChoices) {
  const choices = useChoices(() => props, true)
  const { ${choiceKeys}, ...rest } = props
  return (
    <Choices.Provider value={choices}>
      <${menu}Primitive.Group data-slot='${slot}-group' {...rest} />
    </Choices.Provider>
  )
}`
}

export function menuChoiceSurface(menu: Menu, slot: string) {
  return `function SubSurface(props: SubContentProps) {
  const choices = useChoices(() => props)
  const { class: classProp, className = classProp, ${choiceKeys}, ...rest } = props
  return (
    <Choices.Provider value={choices}>
      <${menu}Primitive.SubContent data-slot='${slot}-sub-content'
        class={cn('z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg', 'cn-${slot}-sub-content', className)}
        {...rest}
      />
    </Choices.Provider>
  )
}`
}
