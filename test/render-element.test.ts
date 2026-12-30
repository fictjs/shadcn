import { renderToString } from '@fictjs/ssr'
import { prop } from 'fict'
import { createSignal } from 'fict/advanced'
import { jsx } from 'fict/jsx-runtime'
import { describe, expect, it } from 'vitest'

import { renderChild, renderElement } from '../packages/primitives/src/render-element'

describe('primitive host rendering', () => {
  it('supplies live slot content to native elements and components without mutating the host', () => {
    const label = createSignal('Previous')
    const read = () => label()
    const link = jsx('a', { href: '#details' })
    const button = jsx((props: { children?: string }) => jsx('button', { children: props.children }), {})
    const hosts = [link, button].map(host => renderChild(host, read))
    for (const value of ['Next', 'Done']) {
      label(value)
      for (const host of hosts) expect(renderToString(() => host)).toContain(value)
    }
    expect(renderToString(() => link)).not.toContain('Done')
    const named = jsx('span', { children: 'Explicit' })
    expect(renderChild(named, read)).toBe(named)
    expect(renderChild(null, read)).toBe('Done')
  })

  it('renders a callback host with the composed label and honors replacement children', () => {
    const read = () => 'Details'
    const link = renderChild(props => jsx('a', { ...props, href: '#details' }), read)
    const named = renderChild(props => jsx('span', { ...props, children: 'Custom' }), read)
    const html = renderToString(() => link)
    expect(html).toContain('href="#details"')
    expect(html).toContain('>Details<')
    const replacement = renderToString(() => named)
    expect(replacement).toContain('>Custom<')
    expect(replacement).not.toContain('Details')
  })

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
