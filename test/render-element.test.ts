import { renderToString } from '@fictjs/ssr'
import { prop } from 'fict'
import { jsx } from 'fict/jsx-runtime'
import { describe, expect, it } from 'vitest'

import { renderElement } from '../packages/primitives/src/render-element'

describe('primitive host rendering', () => {
  it('keeps default host attributes and exposes the live state to callbacks', () => {
    const state = { active: true, label: 'Next' }
    const result = renderToString(() => renderElement('button', {
      type: 'button',
      'aria-pressed': prop(() => state.active),
      render: (attributes, current) => jsx('button', { ...attributes, children: current.label }),
    }, state))
    expect(result).toContain('aria-pressed="true"')
    expect(result).toContain('type="button"')
    expect(result).toContain('>Next</button>')
  })

  it('preserves labels for empty replacement elements while preferring explicit children', () => {
    for (const label of [undefined, 'Override']) {
      const result = renderToString(() => renderElement('span', {
        class: 'base',
        children: 'Default',
        render: jsx('strong', { class: 'accent', ...(label ? { children: label } : {}) }),
      }, {}))
      expect(result).toContain('<strong')
      expect(result).toContain('base accent')
      expect(result).toContain('>' + (label ?? 'Default') + '</strong>')
    }
  })
})
