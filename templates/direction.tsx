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
