import { describe, expect, it } from 'vitest'

import { componentProps, registryPropChecks } from '../scripts/lib/registry-props.mjs'
import { registryProps } from './fixtures/react-registry.json'

describe('consumer prop coverage', () => {
  it('resolves aliased imports and retains only explicit UI component props', () => {
    const props = componentProps('sample.tsx', `
      import { Select as Root, SelectValue } from '@/registry/bases/radix/ui/select'
      import { Popover as Panel } from '@/styles/aria-nova/ui-rtl/popover'
      import { Button } from './controls'
      const usage = <Root {...options} multiple key="a" aria-label="Pick" className="gap-2">
        <Panel dir="rtl" />
        <Button variant="secondary" />
        <SelectValue ref={value} placeholder="Select" data-slot="value" />
        <SelectValue placeholder="Again" />
      </Root>
    `)
    expect([...props].sort()).toEqual(['popover.Popover.dir', 'select.Select.className', 'select.Select.multiple', 'select.SelectValue.placeholder'])
  })

  it('checks the generated UI imports, retaining the label exception only on the reference side', () => {
    const checks = registryPropChecks(registryProps)
    expect(registryProps).toContain('field.FieldLabel.defaultChecked')
    expect(checks.count).toBe(registryProps.length - 1)
    expect(registryProps).toEqual([...new Set(registryProps)].sort())
    expect(registryProps).toEqual(expect.arrayContaining([
      'dropdown-menu.DropdownMenuTrigger.render',
      'sidebar.SidebarMenuButton.render',
      'select.Select.itemToStringValue',
      'button.Button.nativeButton',
      'calendar.Calendar.focusedValue',
      'calendar.RangeCalendar.renderCell',
      'dialog.DialogTrigger.isOpen',
      'popover.Popover.dir',
      'sheet.Sheet.side',
      'tooltip.Tooltip.dir',
    ]))
    const lines = checks.source.split('\n')
    expect(lines.find(line => line.includes("'chart.ChartTooltip'"))).toContain('"defaultIndex"')
    expect(lines.find(line => line.includes("'checkbox.Checkbox'"))).toContain('"defaultChecked"')
    expect(lines.find(line => line.includes("'field.FieldLabel'"))).not.toContain('"defaultChecked"')
  })
})
