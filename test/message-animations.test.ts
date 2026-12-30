import { describe, expect, it, vi } from 'vitest'
import { animateMessage, MESSAGE_ANIMATIONS } from '../packages/primitives/src/message-animations'
import { DEFAULT_CONFIG } from '../src/core/constants'
import { getBuiltinComponent } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'

function target(reduced = false) {
  const player = {}
  const animate = vi.fn<(frames: Keyframe[], options: KeyframeAnimationOptions) => object>(() => player)
  const element = {
    animate,
    ownerDocument: { defaultView: { matchMedia: () => ({ matches: reduced }) } },
  } as unknown as Element
  return { animate, element, player }
}

describe('Message animations', () => {
  it('installs the same presets in the message scroller without an extra dependency', () => {
    const files = renderRegistryEntryFiles(getBuiltinComponent('message-scroller')!, DEFAULT_CONFIG)
    expect(files[0].content).toContain('@/lib/primitives/message-animations')
    expect(files.some(file => file.relativePath.endsWith('/primitives/message-animations.ts'))).toBe(true)
    expect(Object.keys(MESSAGE_ANIMATIONS)).toEqual([
      'fade', 'slide-up', 'slide-side', 'pop', 'spring-bounce', 'blur-fade', 'scale-fade',
    ])
  })

  it.each(Object.values(MESSAGE_ANIMATIONS))('plays $name without changing row dimensions', preset => {
    const { element, animate, player } = target()
    expect(animateMessage(element, preset.id)).toBe(player)
    expect(animateMessage(element, preset.id, 'exit')).toBe(player)
    const [[enter, options], [exit]] = animate.mock.calls
    expect(options.duration).toBe(preset.duration)
    expect(enter[0].opacity).toBe(0)
    expect(enter.at(-1)?.opacity).toBe(1)
    expect(exit[0].opacity).toBe(1)
    expect(exit.at(-1)?.opacity).toBe(0)
    for (const frame of [...enter, ...exit]) {
      expect(Object.keys(frame).every(key => ['opacity', 'filter', 'transform', 'transformOrigin'].includes(key))).toBe(true)
      expect(frame.transform).not.toEqual(expect.stringMatching(/NaN|Infinity/))
    }
    if ('spring' in preset) expect(enter.length).toBeGreaterThan(10)
  })

  it('skips missing targets, unsupported browsers and reduced motion', () => {
    const { element, animate } = target(true)
    expect(animateMessage(null)).toBeUndefined()
    expect(animateMessage({} as Element)).toBeUndefined()
    expect(animateMessage(element)).toBeUndefined()
    expect(animate).not.toHaveBeenCalled()
  })
})
