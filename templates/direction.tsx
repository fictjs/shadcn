import { createContext, useContext, type FictNode } from 'fict'
import { Direction } from '@fictjs/radix-ui'

type TextDirection = 'ltr' | 'rtl'
type Locale = { locale: string; direction: TextDirection }
type DirectionProps = { dir?: TextDirection; direction?: TextDirection; locale?: string; children?: FictNode }
const LocaleContext = createContext<Locale>({ locale: 'en-US', direction: 'ltr' })

export function useLocale() {
  return useContext(LocaleContext)
}

export const useDirection = Direction.useDirection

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
