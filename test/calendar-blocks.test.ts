import { describe, expect, it } from 'vitest'
import { DEFAULT_CONFIG } from '../src/core/constants'
import { calendarBlocks } from '../src/registry/builtin/calendar-blocks'
import { renderRegistryEntryFiles } from '../src/registry/render'

describe('calendar block recipes', () => {
  it('ships 32 distinct recipes under the configured alias', () => {
    const bodies = new Set<string>()
    for (const block of calendarBlocks) {
      const [{ content }] = renderRegistryEntryFiles(block, { ...DEFAULT_CONFIG, componentsDir: 'src/design/kit' })
      expect(content).toContain('/design/kit/')
      expect(content).not.toContain('@/components/ui/')
      expect(content).not.toContain('showcase block')
      bodies.add(content.slice(content.indexOf('Block()')))
    }
    expect(bodies.size).toBe(32)
  })

  it('includes the specific direct dependencies required by interactive blocks', () => {
    const dependencies = Object.fromEntries(calendarBlocks.map(item => [item.name, item.registryDependencies]))
    expect(dependencies['calendar-01']).toEqual(['calendar'])
    expect(dependencies['calendar-20']).toEqual(['button', 'calendar', 'card'])
    expect(dependencies['calendar-27']).toEqual(['calendar', 'card', 'chart', 'date-picker'])
    expect(dependencies['calendar-29']).toEqual(['date-input', 'label'])
    expect(dependencies['calendar-32']).toEqual(['button', 'calendar', 'drawer'])
  })
})
