import { Slot } from '@fictjs/slot'
import type { FictNode, JSX } from 'fict'
import { jsx } from 'fict/jsx-runtime'

export { renderChild, type RenderTarget } from './render-child'

type Intrinsic = JSX.IntrinsicElements

export type RenderProps<Tag extends keyof Intrinsic, State extends object = object> = {
  render?: FictNode | ((props: Intrinsic[Tag], state: State) => FictNode)
}

/**
 * Keep the rendered host mounted. In particular, a new keystroke must not
 * replace the active input. The Fict component boundary unwraps prop getters
 * on demand, and the caller exposes live state through property getters.
 */
export function renderElement<Tag extends keyof Intrinsic & string, State extends object>(
  tag: Tag,
  props: Record<string, unknown> & RenderProps<Tag, State>,
  state: State,
): FictNode {
  const { render, ...attributes } = props
  if (render == null) return jsx(tag, attributes)
  if (typeof render === 'function') {
    function Host(host: Record<string, unknown>) {
      return callback(host as Intrinsic[Tag], state)
    }
    const callback = render
    return jsx(Host, attributes)
  }
  // The provided element wins for its own children. When it only customizes
  // the host, retain the primitive's label, icon or nested controls.
  const { children, ...slot } = attributes
  const element = render && typeof render === 'object' && 'props' in render && 'type' in render
    ? { ...render, props: { children, ...render.props } }
    : render
  return jsx(Slot, { ...slot, children: element })
}
