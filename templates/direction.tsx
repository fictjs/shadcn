import { createContext, useContext, type FictNode, type JSX } from 'fict'
import { Direction } from '@fictjs/radix-ui'

type TextDirection = 'ltr' | 'rtl'
type Locale = { locale: string; direction: TextDirection }
type DirectionProps = { dir?: TextDirection; direction?: TextDirection; locale?: string; children?: FictNode }
const defaultDirection: TextDirection = 'ltr'
const LocaleContext = createContext<Locale>({ locale: 'en-US', direction: defaultDirection })

export function useLocale() {
  return useContext(LocaleContext)
}

export function useDirection(dir?: TextDirection) {
  const inherited = useContext(Direction.DirectionContext)
  return () => dir ?? inherited ?? defaultDirection
}

export function useRootDirection(read: () => TextDirection | (() => TextDirection | undefined) | undefined) {
  const inherited = useDirection()
  return () => {
    const dir = read()
    return (typeof dir === 'function' ? dir() : dir) ?? inherited()
  }
}

export type PhysicalSide = 'top' | 'right' | 'bottom' | 'left'
export type OverlaySide = PhysicalSide | 'inline-start' | 'inline-end'
export type SideProp = OverlaySide | (() => OverlaySide | undefined)

export function resolveSide(side: SideProp | undefined, dir: TextDirection): PhysicalSide | undefined {
  const value = typeof side === 'function' ? side() : side
  if (value === 'inline-start') return dir === 'rtl' ? 'right' : 'left'
  if (value === 'inline-end') return dir === 'rtl' ? 'left' : 'right'
  return value
}

type Vertical = 'top' | 'bottom'
type Horizontal = 'left' | 'right' | 'start' | 'end' | 'inline-start' | 'inline-end'
type Align = 'start' | 'center' | 'end'
export type OverlayPlacement = Vertical | Horizontal
  | `${Vertical} ${Align | 'left' | 'right'}`
  | `${Horizontal} ${Align | Vertical}`

export function resolvePlacement(placement: OverlayPlacement | undefined, dir: TextDirection):
  { side?: PhysicalSide; align?: Align } {
  if (!placement) return {}
  const [base, edge] = placement.split(' ')
  const side = resolveSide(base === 'start' ? 'inline-start' : base === 'end' ? 'inline-end' : base as OverlaySide, dir)
  if (edge === 'left' || edge === 'right') {
    return { side, align: (edge === 'left') === (dir === 'ltr') ? 'start' : 'end' }
  }
  if (edge === 'top' || edge === 'start') return { side, align: 'start' }
  if (edge === 'bottom' || edge === 'end') return { side, align: 'end' }
  return { side, align: 'center' }
}

export type PlacementProps = {
  placement?: OverlayPlacement
  offset?: number
  crossOffset?: number
  class?: string
  className?: string
}

type Option<T> = T | (() => T | undefined)
type Padding = number | Partial<Record<PhysicalSide, number>>
type Surface = {
  align?: Option<Align>
  alignOffset?: Option<number>
  collisionPadding?: Option<Padding>
  style?: JSX.IntrinsicElements['div']['style']
}

// Popper only applies alignmentAxis to an edge. For centered panels, move
// the content within its wrapper and shift the collision limits by the same
// amount so the visible panel still fits inside the requested padding.
function centerOffset(cross: number, horizontal: boolean, panel?: Surface) {
  const input = panel?.collisionPadding
  const padding = (typeof input === 'function' ? input() : input) ?? 0
  const bounds = typeof padding === 'number'
    ? { top: padding, right: padding, bottom: padding, left: padding } : padding
  const [start, end] = horizontal ? ['left', 'right'] as const : ['top', 'bottom'] as const
  const style = panel?.style
  return {
    style: {
      translate: horizontal ? cross + 'px' : '0 ' + cross + 'px',
      ...(style && typeof style === 'object' ? style : {}),
    },
    collisionPadding: {
      ...bounds,
      [start]: (bounds[start] ?? 0) - cross,
      [end]: (bounds[end] ?? 0) + cross,
    },
  }
}

// A positive crossOffset always moves right or down. Floating UI reverses
// alignmentAxis at the end edge and reverses horizontal offsets again in RTL.
export function overlayPosition(
  options: PlacementProps | undefined, side: SideProp | undefined, dir: TextDirection,
  gap?: number, panel?: Surface, defaults?: { side?: PhysicalSide; align?: Align },
) {
  const placement = resolvePlacement(options?.placement, dir)
  const edge = resolveSide(side, dir) ?? placement.side
  const axis = edge ?? defaults?.side ?? 'bottom'
  const horizontal = axis === 'top' || axis === 'bottom'
  const cross = options?.crossOffset
  const input = panel?.align
  const align = (typeof input === 'function' ? input() : input) ?? placement.align ?? defaults?.align ?? 'center'
  const reversed = (align === 'end') !== (horizontal && dir === 'rtl')
  const centered = cross && align === 'center' && panel?.alignOffset === undefined ? cross : 0
  return {
    side: edge,
    align: placement.align,
    sideOffset: options?.offset ?? gap,
    alignOffset: cross !== undefined && reversed ? -cross : cross,
    dir: options?.placement || cross ? dir : undefined,
    centered,
    adjustment: centered ? centerOffset(centered, horizontal, panel) : {},
  }
}

function localeDirection(locale: string): TextDirection {
  const script = new Intl.Locale(locale).maximize().script
  return script && /^(Arab|Hebr|Syrc|Thaa|Nkoo|Adlm|Rohg|Samr|Mand|Yezi)$/.test(script) ? 'rtl' : 'ltr'
}

export function DirectionProvider(props: DirectionProps) {
  const parent = useLocale()
  const locale = props.locale ?? parent.locale
  const direction = props.direction ?? props.dir ?? (props.locale ? localeDirection(locale) : parent.direction)
  return (
    <LocaleContext.Provider value={{ locale, direction }}>
      <Direction.DirectionProvider dir={direction}>{props.children}</Direction.DirectionProvider>
    </LocaleContext.Provider>
  )
}

export const I18nProvider = DirectionProvider
