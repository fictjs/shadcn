import { describe, expect, it } from 'vitest'

import { DEFAULT_CONFIG } from '../src/core/constants'
import { componentSource, sourceFile } from '../src/registry/builtin/source-template'
import { renderRegistryEntryFiles } from '../src/registry/render'

describe('source templates', () => {
  it('embeds headless dependencies and resolves every local import through the project layout', () => {
    const files = renderRegistryEntryFiles(componentSource('steps', 'Wizard', `
      import { cn } from '@/lib/cn'
      import { Button } from "@/components/ui/button"
      import { Root } from '@fictjs/shadcn-primitives/steps'
      import { useContext } from 'fict'
    `, { files: [sourceFile('{{libDir}}/primitives/steps.tsx', 'export const Root = () => null')] }), {
      ...DEFAULT_CONFIG,
      componentsDir: 'src/widgets',
      libDir: 'src/shared',
      aliases: { base: '~' },
    })
    expect(files.map(f => f.relativePath)).toEqual(['src/widgets/steps.tsx', 'src/shared/primitives/steps.tsx'])
    expect(files[0].content).toContain('from "~/shared/cn"')
    expect(files[0].content).toContain('from "~/widgets/button"')
    expect(files[0].content).toContain('from "~/shared/primitives/steps"')
    expect(files[0].content).toContain("from 'fict'")
  })
})
