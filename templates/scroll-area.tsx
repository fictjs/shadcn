import { createMemo, onMount, type FictNode } from 'fict'
import { createSignal, isReactive } from 'fict/advanced'
import { ScrollArea as ScrollAreaPrimitive } from '@fictjs/radix-ui'
import { cn } from '@/lib/cn'
import { useRootDirection } from '@/components/ui/direction'

type RootProps = Parameters<typeof ScrollAreaPrimitive.Root>[0]
type ViewportProps = Parameters<typeof ScrollAreaPrimitive.Viewport>[0]

function inspect(children: FictNode) {
  const content: FictNode[] = []
  const controls: FictNode[] = []
  let explicit = false
  let vertical = false
  function visit(child: FictNode) {
    if (Array.isArray(child)) { child.forEach(visit); return }
    if (isReactive(child)) { visit(child() as FictNode); return }
    if (child && typeof child === 'object' && 'type' in child) {
      const type: unknown = child.type
      if (type === ScrollAreaViewport || type === ScrollAreaPrimitive.Viewport) explicit = true
      if (type === ScrollBar || type === ScrollAreaPrimitive.Scrollbar) {
        controls.push(child)
        const orientation = (child.props as ScrollBarProps | undefined)?.orientation
        if (orientation !== 'horizontal') vertical = true
        return
      }
    }
    content.push(child)
  }
  visit(children)
  return { explicit, vertical, content, controls }
}

export function ScrollArea(props: RootProps) {
  const direction = useRootDirection(() => props.dir)
  const { class: classProp, className = classProp, children, ...rest } = props
  // Preserve explicit viewport compositions, including horizontal-only areas.
  const parts = createMemo(() => inspect(props.children))
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" class={cn('relative overflow-hidden rounded-md border', className)} {...rest} dir={direction()}>
      {parts().explicit ? children : <ScrollAreaViewport>{parts().content}</ScrollAreaViewport>}
      {!parts().explicit && parts().controls}
      {!parts().explicit && !parts().vertical && <ScrollBar />}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

type ScrollBarProps = Omit<ScrollAreaPrimitive.ScrollAreaScrollbarProps, 'orientation'> & {
  orientation?: 'horizontal' | 'vertical'
}

export function ScrollBar(props: ScrollBarProps) {
  const { class: classProp, className = classProp, orientation = 'vertical', ...rest } = props
  // Scrollbar measurements require a real CSS layout engine, including
  // type="always". Render the content on the server and measure after mount.
  const mounted = createSignal(false)
  onMount(() => { if (typeof window !== 'undefined') mounted(true) })
  return mounted() ? (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      class={cn(
        'flex select-none touch-none p-0.5 transition-colors',
        orientation === 'vertical' ? 'h-full w-2.5 border-s border-s-transparent' : 'h-2.5 w-full border-t border-t-transparent',
        'cn-scroll-area-scrollbar',
        className,
      )}
      {...rest}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" class={cn('relative flex-1 rounded-full bg-border', 'cn-scroll-area-thumb')} />
    </ScrollAreaPrimitive.Scrollbar>
  ) : null
}

export function ScrollAreaViewport(props: ViewportProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <ScrollAreaPrimitive.Viewport data-slot="scroll-area-viewport" tabIndex={0} class={cn('h-full w-full rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring/50', className)} {...rest} />
}
