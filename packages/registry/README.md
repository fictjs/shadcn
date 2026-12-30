# @fictjs/shadcn-registry

Parse shadcn registry sources, item manifests and paginated catalogs without a UI runtime.
The schema entry supports browser and server consumers.

```ts
import { registryItemSchema, registrySchema } from '@fictjs/shadcn-registry/schema'

const source = registrySchema.parse({
  name: 'my-ui',
  homepage: 'https://example.org',
  items: [{ name: 'label', type: 'registry:ui', files: [
    { path: 'components/label.tsx', type: 'registry:ui' },
  ] }],
})

const item = registryItemSchema.parse(source.items[0])
```

The schemas describe the shadcn wire format. Validate local files, includes,
install targets and dependency references before distributing a registry.
The MIT notices for shadcn/ui are in `LICENSE.shadcn`.
