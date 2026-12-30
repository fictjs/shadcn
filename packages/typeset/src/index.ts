import { flows, fonts, leadings, measures, sizes, specimens } from './options'

export { flows, fonts, leadings, measures, sizes, specimens }

const faces = fonts.map(font => ({ value: font.name, label: font.title, type: font.type }))
export const typesetOptions = {
  item: specimens,
  body: faces,
  heading: [{ value: 'inherit', label: 'Same as body', type: 'inherit' } as const, ...faces],
  mono: faces,
  scale: sizes,
  leading: leadings,
  flow: flows,
  measure: measures,
}
export type TypesetKey = keyof typeof typesetOptions
export type Typeset = { [K in TypesetKey]: (typeof typesetOptions)[K][number]['value'] }
export type DesignKey = Exclude<TypesetKey, 'item'>

export const defaultTypeset: Readonly<Typeset> = Object.freeze({
  body: 'geist', heading: 'inherit', mono: 'geist-mono',
  scale: '15', measure: '80', leading: '1.75', flow: '1.25em', item: 'docs',
})
const keys = Object.keys(typesetOptions) as TypesetKey[]
export const designKeys = keys.filter((key): key is DesignKey => key !== 'item')

export function isTypesetValue<K extends TypesetKey>(key: K, value: unknown): value is Typeset[K] {
  return Object.hasOwn(typesetOptions, key) && typesetOptions[key].some(option => option.value === value)
}

export function parseTypeset(input: URLSearchParams | string): Typeset {
  const search = typeof input === 'string' ? new URLSearchParams(input.slice(input.indexOf('?') + 1).split('#')[0]) : input
  return Object.fromEntries(keys.map(key => {
    const value = search.get(key)
    return [key, isTypesetValue(key, value) ? value : defaultTypeset[key]]
  })) as Typeset
}

function resolve(input: Partial<Typeset>): Typeset {
  const values = { ...defaultTypeset, ...input }
  for (const key of keys) {
    if (!isTypesetValue(key, values[key])) throw new Error('Unsupported typeset option ' + key)
  }
  return values
}

export function typesetQuery(input: Partial<Typeset> = {}): string {
  const params = new URLSearchParams()
  const values = resolve(input)
  for (const key of keys) {
    if (values[key] !== defaultTypeset[key]) params.set(key, values[key])
  }
  return params.toString()
}

export function shuffleTypeset(input: Partial<Typeset> = {}, locks: ReadonlySet<DesignKey> = new Set()): Typeset {
  const current = resolve(input)
  const next = Object.fromEntries(designKeys.map(key => {
    if (locks.has(key)) return [key, current[key]]
    const choices = typesetOptions[key].filter(option => {
      if (option.value === current[key]) return false
      if (!('type' in option)) return true
      return key === 'mono' ? option.type === 'mono' : option.type !== 'mono'
    })
    return [key, choices[Math.floor(Math.random() * choices.length)]?.value ?? current[key]]
  }))
  return { ...current, ...next }
}

/** Produce a scoped preset and the exact set of Fontsource imports needed to render it. */
export function createTypeset(input: Partial<Typeset> = {}) {
  const values = resolve(input)
  const body = fonts.find(font => font.name === values.body)!
  const mono = fonts.find(font => font.name === values.mono)!
  const heading = fonts.find(font => font.name === values.heading) ?? body
  const dependencies = [...new Set([body.dependency, heading.dependency, mono.dependency])]
  const width = measures.find(option => option.value === values.measure)!.width
  const variables = {
    '--typeset-font-body': body.family,
    '--typeset-font-heading': heading.family,
    '--typeset-font-mono': mono.family,
    '--typeset-size': values.scale + 'px',
    '--typeset-leading': values.leading,
    '--typeset-flow': values.flow,
  }
  const name = 'typeset-' + values.item
  const declarations = Object.entries(variables).map(([property, value]) => `  ${property}: ${value};`)
  const css = [`.${name} {`, ...declarations, `  max-inline-size: ${width};`, '}'].join('\n')
  return { name, width, variables, dependencies, css, className: 'typeset ' + name }
}
