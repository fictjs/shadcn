import { renderToString } from '@fictjs/ssr'
import { jsx } from 'fict/jsx-runtime'
import { ArrowLeft, Camera } from 'lucide'
import { describe, expect, it } from 'vitest'
import { Icon, createIcon } from '../packages/icons/src'

describe('Lucide bindings', () => {
  it('renders labelled SVG nodes at a constant physical stroke width', () => {
    const markup = renderToString(() => jsx(Icon, {
      icon: ArrowLeft, size: 16, absoluteStrokeWidth: true, title: 'Back <home>', class: 'previous',
    }))
    expect(markup).toContain('class="lucide previous"')
    expect(markup).toContain('stroke-width="3"')
    expect(markup).toContain('role="img"')
    expect(markup).toContain('Back &lt;home&gt;')
    expect(markup).toContain('<path')
    expect(markup).not.toContain('aria-hidden')
    expect(markup).not.toContain(' icon=')
  })

  it('keeps named components decorative unless the caller supplies a name', () => {
    const CameraIcon = createIcon(Camera)
    const decorative = renderToString(() => jsx(CameraIcon, { size: '1em', absoluteStrokeWidth: true }))
    expect(decorative).toContain('aria-hidden="true"')
    expect(decorative).toContain('width="1em"')
    expect(decorative).toContain('stroke-width="2"')
    const labelled = renderToString(() => jsx(CameraIcon, { 'aria-label': 'Photo', color: '#080' }))
    expect(labelled).toContain('aria-label="Photo"')
    expect(labelled).toContain('stroke="#080"')
    expect(labelled).not.toContain('aria-hidden')
  })
})
