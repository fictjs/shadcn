// Each installed module owns a scope. An explicit portal controls its content,
// while nested roots start a fresh scope, even for two dialogs of the same kind.
export function portalComponents(name: string, slot: string, primitive = name, privateRoot?: string) {
  return `const PortalScope = createContext({ open: (): boolean => true, portalled: false })

function readOpen(value?: boolean | (() => boolean | undefined)) {
  return typeof value === 'function' ? value() : value
}

function createScope(props: Parameters<typeof ${primitive}Primitive.Root>[0]) {
  const local = createSignal(readOpen(props.defaultOpen) ?? false)
  const open = () => readOpen(props.open) ?? local()
  function change(next: boolean) {
    if (readOpen(props.open) === undefined) local(next)
    props.onOpenChange?.(next)
  }
  return { open, change, portalled: false }
}

${privateRoot ? 'function ' + privateRoot : 'export function ' + name}(props: Parameters<typeof ${primitive}Primitive.Root>[0]) {
  const scope = untrack(() => createScope(props))
  return (
    <PortalScope.Provider value={scope}>
      <${primitive}Primitive.Root data-slot='${slot}' {...props} open={scope.open} onOpenChange={scope.change} />
    </PortalScope.Provider>
  )
}

// Mount focus scopes only after the portal host has joined its document.
function MountedContent(props: { children?: FictNode }) {
  const ready = createSignal(false)
  onMount(() => { ready(true) })
  return ready() ? props.children : null
}

export function ${name}Portal(props: Parameters<typeof ${primitive}Primitive.Portal>[0]) {
  const { children, ...rest } = props
  const scope = useContext(PortalScope)
  // An empty portal mounted before its parent dialog opens would be hidden
  // by the parent's aria-hidden pass for the lifetime of the modal.
  return scope.open() || readOpen(props.forceMount) ? (
    <${primitive}Primitive.Portal data-slot='${slot}-portal' {...rest}>
      <PortalScope.Provider value={{ open: scope.open, portalled: true }}>
        <MountedContent>{children}</MountedContent>
      </PortalScope.Provider>
    </${primitive}Primitive.Portal>
  ) : null
}

type PortalOptions = {
  portalled?: boolean
  forceMount?: Parameters<typeof ${name}Portal>[0]['forceMount']
  container?: Parameters<typeof ${name}Portal>[0]['container']
}

export function ${name}Content(props: ${name}ContentProps & PortalOptions) {
  const scope = useContext(PortalScope)
  const { portalled = true, container, ...rest } = props
  if (!portalled || scope.portalled) return <${name}Surface {...rest} />
  return <${name}Portal container={container} forceMount={props.forceMount}><${name}Surface {...rest} /></${name}Portal>
}`
}

export const contentRef = `// Bind inside Presence. A lazy content ref passed through the primitive
// would be invoked as a getter by Presence instead of receiving the node.
function ContentRef(props: { target: NonNullable<JSX.IntrinsicElements['div']['ref']> }) {
  if (typeof document === 'undefined') return null
  const marker = document.createComment('')
  onMount(() => {
    const node = marker.parentElement as HTMLDivElement | null
    const ref = props.target
    if (!node) return
    if (typeof ref === 'function') {
      ref(node)
      return () => ref(null)
    }
    ref.current = node
    return () => { if (ref.current === node) ref.current = null }
  })
  return marker
}`
