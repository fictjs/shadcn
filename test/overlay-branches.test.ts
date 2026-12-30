import { createRoot, Fragment } from 'fict'
import { reactive } from 'fict/advanced'
import { expect, it, vi } from 'vitest'

import { splitOverlayTrigger, useOverlayBranch } from '../packages/primitives/src/overlay-branches'

class PortalTarget extends EventTarget {
  constructor(readonly owners: string) { super() }
  closest(selector: string) {
    return selector === '[data-overlay-owners]' ? this : null
  }
  getAttribute(name: string) {
    return name === 'data-overlay-owners' ? this.owners : null
  }
}

function outside(target?: PortalTarget) {
  const originalEvent = new Event('focusin')
  target?.dispatchEvent(originalEvent)
  return { detail: { originalEvent }, preventDefault: vi.fn() }
}

it('protects exactly the ancestors of a portal and forwards unrelated events once', () => {
  const root = createRoot(() => [useOverlayBranch(), useOverlayBranch()] as const)
  try {
    const [parent, sibling] = root.value
    expect(parent.owners).toBeUndefined()
    expect(sibling.descendants).not.toBe(parent.descendants)
    const listener = vi.fn()
    const handle = parent.guard(listener)
    const nested = outside(new PortalTarget(parent.descendants + ' child'))
    handle(nested)
    expect(nested.preventDefault).toHaveBeenCalledOnce()
    expect(listener).not.toHaveBeenCalled()
    for (const owners of [sibling.descendants, parent.descendants + '0', '']) {
      const event = outside(new PortalTarget(owners))
      handle(event)
      expect(event.preventDefault).not.toHaveBeenCalled()
      expect(listener).toHaveBeenLastCalledWith(event)
    }
    expect(listener).toHaveBeenCalledTimes(3)
  } finally {
    root.dispose()
  }
})

it('recognizes a retargeted event in the composed path without an application listener', () => {
  const root = createRoot(useOverlayBranch)
  try {
    const event = outside()
    const ancestor = new PortalTarget(root.value.descendants)
    vi.spyOn(event.detail.originalEvent, 'composedPath').mockReturnValue([new EventTarget(), ancestor])
    root.value.guard()(event)
    expect(event.preventDefault).toHaveBeenCalledOnce()
  } finally {
    root.dispose()
  }
})

it('recognizes a direct host with the matching panel and preserves lazy fields and form ownership', () => {
  const host = { type: 'button', props: { children: 'Edit' } }
  const panelType = vi.fn()
  const fields = vi.fn()
  const panel = { type: panelType, props: { className: 'editor', children: fields } }
  const pair = [host, null, ' ', reactive(() => panel)]
  const fragment = { type: Fragment, props: { children: pair } }
  expect(splitOverlayTrigger(fragment, panelType)).toEqual({ host, content: fields, options: { className: 'editor' } })
  const form = { type: 'form', props: { id: 'profile', children: pair } }
  const inside = splitOverlayTrigger(form, panelType)
  expect(inside?.content).toEqual({ type: 'form', props: { id: 'profile', children: fields } })
  expect(form.props.children).toBe(pair)
  expect(splitOverlayTrigger([host, panel], vi.fn())).toBeUndefined()
  expect(splitOverlayTrigger([host, panel, host], panelType)).toBeUndefined()
  expect(splitOverlayTrigger([host, fields], panelType)).toBeUndefined()
  expect(splitOverlayTrigger('Open editor', panelType)).toBeUndefined()
  expect(fields).not.toHaveBeenCalled()
  expect(panelType).not.toHaveBeenCalled()
})
