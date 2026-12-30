import previews from '../../apps/v4/content/docs/components/fict/preview-catalog.json'
import { getBuiltinComponent } from '../registry'

const baseUrl = 'https://fictjs.github.io/shadcn'
const guides = new Map(Object.entries(previews))
const associatedGuides: Record<string, keyof typeof previews> = {
  'create-tanstack-chat': 'tanstack-ai-helper',
  'use-tanstack-chat': 'tanstack-ai-helper',
  'is-mobile': 'sidebar',
  'use-mobile': 'sidebar',
  'use-chat': 'chat',
  'use-form': 'form-tanstack',
  'use-form-action': 'form-next',
  'use-highlighted-code': 'code-block',
  'use-sortable': 'data-table',
  'use-table': 'data-table',
  'use-toast': 'toast',
  'render-element': 'questionnaire',
}

export function runDocs(names: string[]) {
  return names.map(component => {
    const family = guides.has(component) ? component
      : Object.hasOwn(associatedGuides, component) ? associatedGuides[component]
        : [...guides].find(([, examples]) => examples.includes(component))?.[0]
    const examples = family ? guides.get(family) ?? [] : []
    if (!family && component !== 'utils') throw new Error(`Unknown Fict guide: ${component}`)
    const docs = family ? `docs/components/fict/${family}` : 'docs/installation'
    const source = getBuiltinComponent(component) || examples.includes(component) ? component : examples[0]
    return {
      component, base: 'fict',
      links: { docs: `${baseUrl}/${docs}`, source: `${baseUrl}/r/fict/${source}.json` },
      examples,
    }
  })
}
