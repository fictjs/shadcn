import { createContext, useContext, type FictNode } from 'fict'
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

// Content props are spread after these defaults. Floating UI reverses an
// alignment-axis offset on the end edge, while a cross offset keeps its sign.
export function overlayPosition(options: PlacementProps | undefined, side: SideProp | undefined, dir: TextDirection, gap?: number) {
  const placement = resolvePlacement(options?.placement, dir)
  const cross = options?.crossOffset
  return {
    side: resolveSide(side, dir) ?? placement.side,
    align: placement.align,
    sideOffset: options?.offset ?? gap,
    alignOffset: cross !== undefined && placement.align === 'end' ? -cross : cross,
    dir: options?.placement ? dir : undefined,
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
