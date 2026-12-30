import { prop as hostProp, type FictNode as HostNode, type JSX as HostJSX } from 'fict'
import { reactive as hostBinding } from 'fict/advanced'

export type RenderTarget = { render?: HostJSX.Element }

/** Supply the slot's children only when the replacement has none of its own.
 * A native element reads a binding, while a component reads a prop getter.
 * Reading either eagerly would freeze the initial label. */
export function renderChild(render: HostNode, read: () => HostNode): HostNode {
  if (render == null) return read()
  if (typeof render !== 'object' || !('type' in render) || !('props' in render)) return render
  if (render.props?.children != null) return render
  const children = typeof render.type === 'function' ? hostProp(read) : hostBinding(read)
  return { ...render, props: { ...render.props, children } }
}
