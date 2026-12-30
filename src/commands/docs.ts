import previews from '../../apps/v4/content/docs/components/fict/preview-catalog.json'
import { getBuiltinComponent } from '../registry'

const baseUrl = 'https://fictjs.github.io/shadcn'
const guides = new Map(Object.entries(previews))

export function runDocs(names: string[]) {
  return names.map(component => {
    const family = guides.has(component) ? component
      : [...guides].find(([, examples]) => examples.includes(component))?.[0]
    if (!family) throw new Error(`Unknown Fict guide: ${component}`)
    const examples = guides.get(family) ?? []
    const docs = `docs/components/fict/${family}`
    const source = getBuiltinComponent(component) || examples.includes(component) ? component : examples[0]
    return {
      component, base: 'fict',
      links: { docs: `${baseUrl}/${docs}`, source: `${baseUrl}/r/fict/${source}.json` },
      examples,
    }
  })
}
