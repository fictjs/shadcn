import { describe, expect, it } from 'vitest'
import {
  documentIconNames,
  referenceDocumentIcons,
  renderedIconKeys,
} from '../scripts/lib/gallery-icons.mjs'

const catalog = {
  CalendarIcon: {
    lucide: 'CalendarIcon',
    tabler: 'IconCalendar',
    phosphor: 'CalendarIcon',
    remixicon: 'RiCalendarLine',
    hugeicons: 'Calendar01Icon',
  },
}

describe('documentation icon coverage', () => {
  it('reads JSX, prop and table references from each provider without counting property names or types', () => {
    const icons = referenceDocumentIcons('example.tsx', `
      import { PlusIcon as Add, X, Trash, Globe, File, type LucideIcon } from 'lucide-react'
      import type { SearchIcon } from 'lucide-react'
      import { IconInbox as Inbox } from '@tabler/icons-react'
      import { ArrowRightIcon } from '@/registry/icons/__lucide__'
      type Shape = { glyph: typeof Globe | SearchIcon | LucideIcon }
      const options = [{ icon: X, File: location.File }]
      const view = <Button icon={Inbox} File="Trash"><Add /><ArrowRightIcon /></Button>
    `)
    expect(icons).toEqual(new Set(['lucide:Plus', 'lucide:X', 'tabler:IconInbox', 'lucide:ArrowRight']))
  })

  it('checks JSX tags against actual glyph mappings including aliased controls', () => {
    const used = renderedIconKeys('date-input.tsx', `
      import { CalendarIcon as Picker } from "@/lib/component-icons"
      const calendar = <Picker></Picker>
    `, catalog)
    const controls = new Map([['@/components/ui/date-input#DateInput', used]])
    const example = `
      import { CalendarIcon } from '@/lib/example-icons'
      import { DateInput as DateField, parseDateInput } from '@/components/ui/date-input'
      import { DateInput } from '@/other'
      const unused = <DateInput>CalendarIcon DateField</DateInput>
    `
    expect(renderedIconKeys('example.tsx', example, catalog, controls).size).toBe(0)
    const keys = renderedIconKeys('example.tsx', example + 'const field = <DateField />', catalog, controls)
    expect(documentIconNames(keys)).toEqual(new Set(['lucide:Calendar', 'tabler:IconCalendar']))
  })

  it('rejects missing mappings even when the imported name has a local alias', () => {
    expect(() => renderedIconKeys('example.tsx', `
      import { ClockIcon as Clock } from '@/lib/example-icons'
    `, catalog)).toThrow('Unknown icon ClockIcon in example.tsx')
  })
})
