import { Parser } from 'htmlparser2'

// Code samples, comments and JSON can all contain text that looks like a
// link. Only attributes on actual elements participate in page navigation.
export function staticReferences(html) {
  const paths = new Set()
  const ids = new Set()
  const previews = new Set()
  const parser = new Parser({
    onopentag(_name, attributes) {
      for (const key of ['href', 'src', 'action', 'formaction']) {
        const value = attributes[key]?.trim()
        if (value?.startsWith('/') && !value.startsWith('//')) paths.add(value)
      }
      if (attributes.id) ids.add(attributes.id)
      if (attributes['data-doc-preview-name']) previews.add(attributes['data-doc-preview-name'])
    },
  })
  parser.end(html)
  return { paths, ids, previews }
}
