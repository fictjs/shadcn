import { renderToString } from '@fictjs/ssr'
import { jsx } from 'fict/jsx-runtime'
import { describe, expect, it } from 'vitest'

import * as hugeicons from '../packages/icons/src/glyphs/hugeicons'
import * as lucide from '../packages/icons/src/glyphs/lucide'
import * as phosphor from '../packages/icons/src/glyphs/phosphor'
import * as remixicon from '../packages/icons/src/glyphs/remixicon'
import * as tabler from '../packages/icons/src/glyphs/tabler'

describe('component glyphs', () => {
  for (const [name, icons] of Object.entries({ lucide, hugeicons, tabler, phosphor, remixicon })) {
    it(`renders every ${name} glyph as labelled and decorative SVG`, () => {
      expect(Object.keys(icons)).toEqual(Object.keys(lucide))
      expect(Object.keys(icons)).toHaveLength(21)
      for (const Icon of Object.values(icons)) {
        const decorative = renderToString(() => jsx(Icon, { size: 16, className: 'symbol' }))
        expect(decorative).toContain('aria-hidden="true"')
        expect(decorative).toContain('class="symbol"')
        expect(decorative).toContain('width="16"')
        expect(decorative).toContain(`data-icon-library="${name}"`)
        expect(decorative).toMatch(/<(?:path|rect|circle) /)
        expect(decorative).not.toMatch(/strokeWidth|strokeLinecap|undefined| key=/)
        const labelled = renderToString(() => jsx(Icon, { title: 'Accept <save>' }))
        expect(labelled).toContain('role="img"')
        expect(labelled).toContain('aria-label="Accept &lt;save&gt;"')
        expect(labelled).not.toContain('aria-hidden')
      }
    })
  }

  it('keeps the two select, calendar and navigation arrow mappings distinct', () => {
    const render = (icon: typeof tabler.SelectorIcon) => renderToString(() => jsx(icon, {}))
    expect(render(tabler.SelectorIcon)).toContain('IconSelector')
    expect(render(tabler.ChevronDownIcon)).toContain('IconChevronDown')
    expect(render(hugeicons.CalendarChevronDownIcon)).toContain('ArrowDownIcon')
    expect(render(hugeicons.ChevronDownIcon)).toContain('ArrowDown01Icon')
    expect(render(hugeicons.SelectorIcon)).toContain('UnfoldMoreIcon')
  })
})
