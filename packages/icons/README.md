# @fictjs/shadcn-icons

Render Lucide's named SVG imports with Fict, including on the server. Install
`lucide@0.474.0` in the consuming application to use the same icon node format.

```tsx
import { ArrowLeft, Camera } from 'lucide'
import { Icon, createIcon } from '@fictjs/shadcn-icons'

const BackIcon = createIcon(ArrowLeft)

export function Toolbar() {
  return (
    <div>
      <button><BackIcon size={16} />Back</button>
      <Icon icon={Camera} title="Photo" size={32} absoluteStrokeWidth />
    </div>
  )
}
```

Icons are decorative by default. Provide `title`, `aria-label` or
`aria-labelledby` for a meaningful standalone icon. Label an icon-only
button on the button itself. Only pass trusted icon imports to the renderer.
Importing the full `icons` object prevents unused icons from being removed.
