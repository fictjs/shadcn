import { render } from 'fict'
import { useEffect } from 'storybook/preview-api'

export function renderFict(factory) {
  const root = document.createElement('div')
  // Mount after Storybook attaches the canvas. Return Fict's disposer so
  // switching stories or changing controls releases listeners and portals.
  useEffect(() => render(factory, root), [root])
  return root
}
