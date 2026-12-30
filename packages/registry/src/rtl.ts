import { rewriteClassLiterals } from './classes'

// Logical equivalents for shadcn utilities, adapted from shadcn/ui (MIT).
const logical = new Map([
  ['ml', 'ms'], ['mr', 'me'], ['pl', 'ps'], ['pr', 'pe'],
  ['left', 'start'], ['right', 'end'], ['inset-l', 'inset-inline-start'], ['inset-r', 'inset-inline-end'],
  ['rounded-tl', 'rounded-ss'], ['rounded-tr', 'rounded-se'], ['rounded-bl', 'rounded-es'], ['rounded-br', 'rounded-ee'],
  ['rounded-l', 'rounded-s'], ['rounded-r', 'rounded-e'], ['border-l', 'border-s'], ['border-r', 'border-e'],
  ['scroll-ml', 'scroll-ms'], ['scroll-mr', 'scroll-me'], ['scroll-pl', 'scroll-ps'], ['scroll-pr', 'scroll-pe'],
])
const fixed = new Map([
  ['text-left', 'text-start'], ['text-right', 'text-end'], ['float-left', 'float-start'], ['float-right', 'float-end'],
  ['clear-left', 'clear-start'], ['clear-right', 'clear-end'], ['origin-left', 'origin-start'], ['origin-right', 'origin-end'],
  ['origin-top-left', 'origin-top-start'], ['origin-top-right', 'origin-top-end'],
  ['origin-bottom-left', 'origin-bottom-start'], ['origin-bottom-right', 'origin-bottom-end'],
  ['cn-rtl-flip', 'rtl:rotate-180'],
])
const opposite = new Map([['cursor-w-resize', 'cursor-e-resize'], ['cursor-e-resize', 'cursor-w-resize']])

// A ':' in an arbitrary variant, custom property or quoted value is not a separator.
function splitUtility(token: string): [string, string] {
  let start = 0
  let depth = 0
  let quote = ''
  for (let index = 0; index < token.length; index++) {
    const char = token[index]
    if (char === '\\') index++
    else if (quote) {
      if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (char === '[' || char === '(') depth++
    else if (char === ']' || char === ')') depth--
    else if (char === ':' && depth === 0) start = index + 1
  }
  return [token.slice(0, start), token.slice(start)]
}

function mapUtility(variants: string, value: string): string {
  const exact = fixed.get(value)
  if (exact) return exact
  if (variants.includes('data-[side=inline-start]')) {
    value = value.replace(/^(slide-in-from|slide-out-to)-right(?=[-/]|$)/, '$1-end')
  } else if (variants.includes('data-[side=inline-end]')) {
    value = value.replace(/^(slide-in-from|slide-out-to)-left(?=[-/]|$)/, '$1-start')
  }
  const sign = value.startsWith('-') ? '-' : ''
  const positive = value.slice(sign.length)
  for (const [key, replacement] of logical) {
    if (!positive.startsWith(key + '-') && !(positive === key && /^(?:rounded|border)-/.test(key))) continue
    if ((key === 'left' || key === 'right') && /data-\[side=(?:left|right)\]/.test(variants)) return value
    return sign + replacement + positive.slice(key.length)
  }
  return value
}

/** Enable direction-sensitive utilities while keeping repeated migrations stable. */
export function applyRtlMapping(input: string): string {
  return mapClasses(input, false)
}

function mapClasses(input: string, portable: boolean): string {
  const present = new Set(input.split(/\s+/))
  return input.replace(/\S+/g, token => {
    const [variants, raw] = splitUtility(token)
    if (!raw || /(?:^|:)(?:rtl|ltr):/.test(variants)) return token
    const leading = raw.startsWith('!') ? '!' : ''
    const trailing = raw.endsWith('!') ? '!' : ''
    const value = raw.slice(leading.length, raw.length - trailing.length)
    let reversed = opposite.get(value)
    if (/^-?translate-x-/.test(value)) reversed = value.startsWith('-') ? value.slice(1) : '-' + value
    const spacing = value.match(/^(space|divide)-x(?:-(?!reverse$).+)?$/)
    if (spacing) reversed = spacing[1] + '-x-reverse'
    let mapped = mapUtility(variants, value)
    // Standalone projects can run this codemod without installing extra
    // logical origin, inset or animation plugins on top of Tailwind v4.
    if (portable && mapped !== value) {
      mapped = mapped.replace(/^(-?)inset-inline-(start|end)-/, '$1$2-')
      if (/^origin-(?:(?:top|bottom)-)?(?:start|end)$/.test(mapped)
        || /^slide-(?:in-from|out-to)-(?:start|end)(?=[-/]|$)/.test(mapped)) {
        reversed = value.replace(/-(left|right)(?=[-/]|$)/, (_, side) => side === 'left' ? '-right' : '-left')
      }
    }
    if (reversed) {
      const extra = 'rtl:' + variants + leading + reversed + trailing
      if (present.has(extra)) return token
      present.add(extra)
      return token + ' ' + extra
    }
    return variants + leading + mapped + trailing
  })
}

/**
 * Edit only literal ranges. Never reprint TSX, comments, user text or JS
 * expressions. Menu primitives accept logical start/end on these components.
 */
export function transformDirection(source: string, rtl = true, file = 'source.tsx'): string {
  if (!rtl) return source
  return rewriteClassLiterals(source, file, value => mapClasses(value, true),
    side => side === 'right' ? 'inline-end' : side === 'left' ? 'inline-start' : side,
  )
}
