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

Use `@fictjs/shadcn-registry/transform` to migrate import declarations or RTL classes in memory.

```ts
import { transformDirection, transformRegistryImports } from '@fictjs/shadcn-registry/transform'

const source = `import * as Dialog from '@fictjs/dialog'
export const Title = () => <Dialog.Title class="ml-2">Files</Dialog.Title>`
const { content, unsupported } = transformRegistryImports(source, 'radix', 'panel.tsx')
const logical = transformDirection(content, true, 'panel.tsx')
```

`transformDirection` edits literal classes and supported menu sides. It preserves
comments, quoted text and dynamic templates. `applyRtlMapping` exposes the
reference utility mappings. For TSX the transform uses native Tailwind classes
and explicit RTL variants when logical aliases need an extra plugin.
