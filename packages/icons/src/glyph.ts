import { prop, type FictNode, type JSX } from 'fict'
import { jsx } from 'fict/jsx-runtime'

export type GlyphProps = Omit<JSX.IntrinsicElements['svg'], 'size' | 'title' | 'children'> & {
  size?: number | string
  title?: string
}
type Attributes = Readonly<Record<string, string | number>>
type Shapes = readonly (readonly [string, Attributes])[]

/** Only the selected component's shapes are reachable in the application bundle. */
export function createGlyph(library: string, name: string, attributes: Attributes, shapes: Shapes) {
  return function Glyph(props: GlyphProps): FictNode {
    const rest = { ...props }
    delete rest.className
    delete rest.title
    delete rest.size
    const labelled = () => Boolean(props.title || props['aria-label'] || props['aria-labelledby'])
    return jsx('svg', {
      ...attributes,
      focusable: 'false',
      ...rest,
      class: prop(() => props.className ?? props.class),
      'data-icon-library': library,
      'data-icon-name': name,
      width: prop(() => props.width ?? props.size ?? '1em'),
      height: prop(() => props.height ?? props.size ?? '1em'),
      role: prop(() => props.role ?? (labelled() ? 'img' : undefined)),
      'aria-hidden': prop(() => props['aria-hidden'] ?? (labelled() ? undefined : 'true')),
      'aria-label': prop(() => props['aria-label'] ?? props.title),
      children: shapes.map(([tag, values]) => jsx(tag, library === 'hugeicons'
        ? Object.fromEntries(Object.entries(values).filter(([key]) => key !== 'key').map(([key, value]) =>
          [key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase()), value]))
        : values)),
    })
  }
}
