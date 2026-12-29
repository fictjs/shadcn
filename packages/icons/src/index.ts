import { prop, type FictNode, type JSX } from 'fict'
import { reactive } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import type { IconNode } from 'lucide'

export type { IconNode } from 'lucide'

export type IconProps = Omit<JSX.IntrinsicElements['svg'], 'children' | 'color' | 'size' | 'title'> & {
  size?: number | string
  color?: string
  title?: string
  'stroke-width'?: string | number
  absoluteStrokeWidth?: boolean
}

function renderIcon(props: IconProps, node: () => IconNode): FictNode {
  const rest = { ...props } as IconProps & { icon?: IconNode }
  delete rest.icon
  delete rest.size
  delete rest.color
  delete rest.title
  delete rest.className
  delete rest.absoluteStrokeWidth
  delete rest.strokeWidth
  const labelled = () => Boolean(props.title || props['aria-label'] || props['aria-labelledby'])
  function thickness() {
    const width = props.strokeWidth ?? props['stroke-width'] ?? 2
    const units = Number(props.size ?? props.width ?? 24)
    if (!props.absoluteStrokeWidth || !Number.isFinite(units) || units <= 0 || !Number.isFinite(Number(width))) return width
    return Number(width) * 24 / units
  }
  return jsx('svg', {
    ...node()[1],
    focusable: 'false',
    ...rest,
    'data-slot': 'icon',
    class: prop(() => ['lucide', props.className ?? props.class].filter(Boolean).join(' ')),
    width: prop(() => props.width ?? props.size ?? 24),
    height: prop(() => props.height ?? props.size ?? 24),
    stroke: prop(() => props.stroke ?? props.color ?? 'currentColor'),
    'stroke-width': prop(thickness),
    role: prop(() => props.role ?? (labelled() ? 'img' : undefined)),
    'aria-hidden': prop(() => props['aria-hidden'] ?? (labelled() ? undefined : 'true')),
    'aria-label': prop(() => props['aria-label']),
    'aria-labelledby': prop(() => props['aria-labelledby']),
    children: reactive(() => [
      props.title ? jsx('title', { children: props.title }) : null,
      ...node()[2]?.map(([tag, attrs]) => jsx(tag, attrs)) ?? [],
    ]),
  })
}

/** Pass a named icon import from lucide, never an untrusted SVG payload. */
export function Icon(props: IconProps & { icon: IconNode }): FictNode {
  return renderIcon(props, () => props.icon)
}

export function createIcon(icon: IconNode) {
  return function LucideIcon(props: IconProps): FictNode {
    return renderIcon(props, () => icon)
  }
}
