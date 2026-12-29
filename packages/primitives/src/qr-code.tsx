import { createMemo, prop, type FictNode } from 'fict'
import { jsx } from 'fict/jsx-runtime'
import { encode } from 'uqr'

export interface QRCodeProps {
  value: string | (() => string)
  size?: number
  level?: 'L' | 'M' | 'Q' | 'H'
  fgColor?: string
  bgColor?: string
  title?: string
  'aria-label'?: string
  class?: string
  className?: string
  id?: string
}

// Emit a path per symbol, combining consecutive dark modules in each row.
// The four-module quiet zone is part of the viewBox even with no surrounding CSS.
function geometry(value: string, level: QRCodeProps['level']) {
  const { data, size } = encode(value, { ecc: level ?? 'M', border: 4 })
  const segments: string[] = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size;) {
      if (!data[y][x]) {
        x++
        continue
      }
      const start = x
      while (x < size && data[y][x]) x++
      segments.push('M' + start + ' ' + y + 'h' + (x - start) + 'v1H' + start + 'z')
    }
  }
  return { viewBox: '0 0 ' + size + ' ' + size, d: segments.join('') }
}

export function QRCode(props: QRCodeProps): FictNode {
  const shape = createMemo(() => geometry(typeof props.value === 'function' ? props.value() : props.value, props.level))
  const size = prop(() => props.size ?? 160)
  return jsx('svg', {
    xmlns: 'http://www.w3.org/2000/svg',
    'data-slot': 'qr-code', role: 'img',
    'aria-label': prop(() => props['aria-label'] ?? props.title ?? 'QR code'),
    id: prop(() => props.id), class: prop(() => props.className ?? props.class),
    width: size, height: size, viewBox: prop(() => shape().viewBox),
    'shape-rendering': 'crispEdges',
    children: [
      jsx('rect', { width: '100%', height: '100%', fill: prop(() => props.bgColor ?? '#fff') }),
      jsx('path', { fill: prop(() => props.fgColor ?? '#000'), d: prop(() => shape().d) }),
    ],
  })
}
