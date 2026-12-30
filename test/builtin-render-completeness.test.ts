import { describe, expect, it } from 'vitest'

import { DEFAULT_CONFIG, RUNTIME_DEPENDENCIES } from '../src/core/constants'
import { getBuiltinComponent } from '../src/registry'
import { renderRegistryEntryFiles } from '../src/registry/render'
import { builtinBlocks, builtinComponents, builtinThemes } from '../src/registry/builtin'

describe('builtin registry render completeness', () => {
  it('renders every builtin component, block, and theme file successfully', () => {
    const entries = [...builtinComponents, ...builtinBlocks, ...builtinThemes]
    const seen = new Set<string>()
    let totalFiles = 0

    for (const entry of entries) {
      expect(seen.has(entry.name)).toBe(false)
      seen.add(entry.name)

      const renderedFiles = renderRegistryEntryFiles(entry, DEFAULT_CONFIG)
      expect(renderedFiles.length).toBeGreaterThan(0)

      for (const rendered of renderedFiles) {
        totalFiles += 1
        expect(rendered.relativePath.length).toBeGreaterThan(0)
        expect(rendered.relativePath.includes('{{')).toBe(false)
        expect(rendered.content.length).toBeGreaterThan(0)
        expect(rendered.content.endsWith('\n')).toBe(true)
        expect(rendered.hash).toMatch(/^[a-f0-9]{64}$/)
      }
    }

    expect(seen.size).toBe(entries.length)
    expect(totalFiles).toBeGreaterThanOrEqual(entries.length)
  })

  it('keeps non-Radix helpers self-contained', () => {
    const selfContainedEntries = [
      'calendar',
      'combobox',
      'command',
      'resizable',
      'skeleton',
      'toast',
    ]

    for (const name of selfContainedEntries) {
      const entry = getBuiltinComponent(name)
      expect(entry, name).toBeDefined()
      expect(entry?.dependencies).not.toContain('@fictjs/ui-primitives')

      const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
        .map(file => file.content)
        .join('\n')
      expect(source, name).not.toContain("from '@fictjs/ui-primitives'")
    }
  })

  it('renders the Badge API used by website examples', () => {
    const entry = getBuiltinComponent('badge')
    expect(entry).not.toBeNull()
    expect(entry!.dependencies).toContain('@fictjs/radix-ui')
    const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')

    expect(source).toContain("import { Slot } from '@fictjs/radix-ui'")
    expect(source).toContain("ghost: 'cn-badge-variant-ghost border-transparent")
    expect(source).toContain("link: 'cn-badge-variant-link border-transparent")
    expect(source).toContain('asChild?: false')
    expect(source).toContain('asChild: true')
    expect(source).toContain("return <span class={classValue} data-slot='badge'")
  })

  it('renders the Switch sizes used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('switch')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("size?: 'default' | 'sm'")
    expect(source).toContain('data-size={size}')
    expect(source).toContain("size === 'sm' ? 'h-4 w-7' : 'h-5 w-9'")
    expect(source).toContain("'h-3 w-3 data-[state=checked]:translate-x-3 rtl:data-[state=checked]:-translate-x-3'")
  })

  it('renders the Native Select API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('native-select')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("size?: 'default' | 'sm'")
    expect(source).toContain("data-slot='native-select-wrapper'")
    expect(source).toContain("data-slot='native-select-icon'")
    expect(source).toContain('export function NativeSelectOptGroup')
  })

  it('renders the Select grouping API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('select')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function SelectGroup')
    expect(source).toContain('export function SelectLabel')
    expect(source).toContain('export function SelectSeparator')
  })

  it('renders the Popover composition API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('popover')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function PopoverHeader')
    expect(source).toContain('export function PopoverTitle')
    expect(source).toContain('export function PopoverDescription')
  })

  it('renders the Input Group composition API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('input-group')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export const InputGroupButton: typeof Button')
    expect(source).toContain('export function InputGroupText')
    expect(source).toContain('export function InputGroupTextarea')
    expect(source).toContain("align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end'")
  })

  it('renders the Button Group separator used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('button-group')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function ButtonGroupSeparator')
  })

  it('renders the Context Menu APIs used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('context-menu')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function ContextMenuRadioGroup')
    expect(source).toContain('export function ContextMenuCheckboxItem')
    expect(source).toContain('export function ContextMenuRadioItem')
    expect(source).toContain('export function ContextMenuShortcut')
  })

  it('renders the Dropdown Menu APIs used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('dropdown-menu')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function DropdownMenuRadioGroup')
    expect(source).toContain('export function DropdownMenuGroup')
    expect(source).toContain('export function DropdownMenuShortcut')
  })

  it('renders the directional Drawer API used by website examples', () => {
    const entry = getBuiltinComponent('drawer')
    const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')

    expect(source).toContain("type DrawerDirection = 'top' | 'right' | 'bottom' | 'left'")
    expect(source).toContain("function direction(): DrawerDirection")
    expect(source).toContain("<SheetContent\n      side={direction()}")
    expect(source).toContain("data-drawer-direction={direction()}")
    expect(source).not.toContain('Sheet as Drawer')
  })

  it('renders the progressive Chart API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('chart')!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')

    expect(source).toContain('secondaryValue?: number')
    expect(source).toContain('showGrid?: boolean')
    expect(source).toContain("showAxis?: ChartPlotProps['axes']")
    expect(source).toContain("axes?: boolean | 'x' | 'y'")
    expect(source).toContain('axes={props.showAxis ?? false}')
    expect(source).toContain('showTooltip?: boolean')
    expect(source).toContain("data-slot='bar-sparkline'")
    expect(source).toContain('export function ChartTooltipContent')
  })

  it('renders the Alert Dialog API used by website examples', () => {
    const entry = getBuiltinComponent('alert-dialog')
    const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')

    expect(source).toContain("size?: 'default' | 'sm'")
    expect(source).toContain("size === 'sm' ? 'max-w-xs' : 'max-w-lg'")
    expect(source).toContain('export function AlertDialogMedia')
    expect(source).toContain("Pick<NonNullable<Parameters<typeof buttonVariants>[0]>, 'variant' | 'size'>")
    expect(source.match(/buttonVariants\(\{ variant, size \}\)/g)).toHaveLength(2)
  })

  it('renders the Avatar API used by website examples', () => {
    const entry = getBuiltinComponent('avatar')
    expect(entry?.dependencies).toContain('@fictjs/radix-ui')
    const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')

    expect(source).toContain("import { Avatar as AvatarPrimitive, Slot } from '@fictjs/radix-ui'")
    expect(source).toContain("size?: 'default' | 'sm' | 'lg'")
    expect(source).toContain("data-slot='avatar-badge'")
    expect(source).toContain('export function AvatarGroup')
    expect(source).toContain('export function AvatarGroupCount')
  })

  it('renders the Card API used by website examples', () => {
    const entry = getBuiltinComponent('card')
    const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')

    expect(source).toContain("size?: 'default' | 'sm'")
    expect(source).toContain("data-slot='card'")
    expect(source).toContain("data-slot='card-action'")
    expect(source).toContain('export function CardAction')
  })

  it('renders the Kbd API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('kbd')!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')
    expect(source).toContain("data-slot='kbd'")
    expect(source).toContain('export function KbdGroup')
    expect(source).toContain("data-slot='kbd-group'")
  })

  it('renders the Empty API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('empty')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("data-slot='empty'")
    expect(source).toContain('export function EmptyHeader')
    expect(source).toContain('export function EmptyMedia')
    expect(source).toContain('export function EmptyContent')
  })

  it('renders the Sonner API used by website examples', () => {
    const toastSource = renderRegistryEntryFiles(getBuiltinComponent('toast')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    const sonnerSource = renderRegistryEntryFiles(getBuiltinComponent('sonner')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(toastSource).toContain("export type ToastVariant = 'default' | 'success' | 'info' | 'warning' | 'error' | 'promise'")
    expect(toastSource).toContain("export type ToastPosition = 'top-left'")
    expect(toastSource).toContain('action?: ToastActionRecord')
    expect(toastSource).toContain("data-position={position}")
    expect(toastSource).toContain("data-variant={variant}")
    expect(sonnerSource).toContain('ToastActionRecord as SonnerActionRecord')
    expect(sonnerSource).toContain('ToastPosition as SonnerPosition')
  })

  it('renders the Tabs API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('tabs')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("variant?: 'default' | 'line'")
    expect(source).toContain("data-variant={variant}")
    expect(source).toContain("variant === 'default' ? 'cn-tabs-list-variant-default rounded-lg bg-muted p-1'")
    expect(source).toContain(" : 'cn-tabs-list-variant-line gap-4 border-b bg-transparent p-0")
    expect(source).toContain('[[data-variant=line]_&][data-state=active]:border-foreground')
  })

  it('renders the Tooltip API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('tooltip')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function TooltipTrigger(')
    expect(source).toContain('delayDuration = 0')
    expect(source).toMatch(/<TooltipPrimitive\.Trigger data-slot=['"]tooltip-trigger['"] asChild=\{asChild \|\| render != null\}/)
    expect(source).toContain('renderChild(render, () => children)')
    expect(source).toContain('<TooltipPortal container={container} forceMount={props.forceMount}>')
    expect(source).toContain('<TooltipPrimitive.Arrow data-slot="tooltip-arrow"')
    expect(source).toContain('export const TooltipTriggerEl = TooltipPrimitive.Trigger')
  })

  it('renders the Command dialog API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('command')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function CommandDialog(')
    expect(source).toContain('<Dialog open={open} onOpenChange={change}')
    expect(source).toContain('aria-activedescendant={model.activeId()}')
    expect(source).toContain('onCloseAutoFocus={restore}')
  })

  it('renders the Field composition API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('field')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("orientation?: 'vertical' | 'horizontal' | 'responsive'")
    expect(source).toContain("data-slot='field'")
    expect(source).toContain('export function FieldSet')
    expect(source).toContain('export function FieldLegend')
    expect(source).toContain('export function FieldGroup')
    expect(source).toContain('export function FieldContent')
    expect(source).toContain('export function FieldSeparator')
  })

  it('renders the Item API used by website examples', () => {
    const entry = getBuiltinComponent('item')!
    expect(entry.dependencies).toContain('@fictjs/radix-ui')
    const source = renderRegistryEntryFiles(entry, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("variant?: 'default' | 'outline' | 'muted'")
    expect(source).toContain("size?: 'default' | 'sm' | 'xs'")
    expect(source).toContain("if (asChild || render != null) return <Slot.Root data-slot='item'")
    expect(source).toContain('export const ItemMedia = ItemLeading')
    expect(source).toContain('export const ItemActions = ItemTrailing')
    expect(source).toContain('export function ItemGroup')
    expect(source).toContain('export function ItemHeader')
  })

  it('renders the Menubar API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('menubar')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export function MenubarGroup')
    expect(source).toContain('export function MenubarRadioGroup')
    expect(source).toContain('export function MenubarSub')
    expect(source).toContain('export function MenubarCheckboxItem')
    expect(source).toContain('export function MenubarRadioItem')
    expect(source).toContain('export function MenubarSeparator')
    expect(source).toContain('export function MenubarShortcut')
    expect(source).toContain('export function MenubarSubTrigger')
    expect(source).toContain('export function MenubarSubContent')
  })

  it('renders the Toggle Group variants, sizing, spacing, and orientation API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('toggle-group')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("import { createContext, useContext } from 'fict'")
    expect(source).toContain("variant?: 'default' | 'outline'")
    expect(source).toContain("size?: 'default' | 'sm' | 'lg'")
    expect(source).toContain('spacing?: number')
    expect(source).toContain("data-slot='toggle-group'")
    expect(source).toContain('data-spacing={spacing}')
    expect(source).toContain("'--toggle-group-gap': `${spacing * 0.25}rem`")
    expect(source).toContain('data-[orientation=vertical]:flex-col')
    expect(source).toContain('<ToggleGroupContext.Provider value={{ variant, size, spacing }}>')
    expect(source).toContain('const resolvedVariant = context.variant ?? variant')
    expect(source).toContain('toggleVariants({ variant: resolvedVariant, size: resolvedSize })')
  })

  it('renders the Calendar selection, range, multi-month, caption, and day customization API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('calendar')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('export type CalendarDateRange = { from?: Date; to?: Date }')
    expect(source).toContain("type CalendarMode = 'single' | 'range' | 'multiple'")
    expect(source).toContain('selected?: MaybeAccessor<Input>')
    expect(source).toContain('onSelect?: (value: T | undefined, day: Date, modifiers: CalendarDayModifiers, event: MouseEvent)')
    expect(source).toContain('numberOfMonths?: number')
    expect(source).toContain("type Caption = 'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years'")
    expect(source).toContain('showWeekNumber?: boolean')
    expect(source).toContain('disabled?: DateMatchers')
    expect(source).toContain('dayContent?: (date: Date, modifiers: CalendarDayModifiers) => FictNode')
    expect(source).toContain("if (props.mode === 'range')")
    expect(source).toContain('data-slot="calendar-months"')
    expect(source).toContain('monthOffset={monthOffset}')
    expect(source).toContain('aria-label="Choose the Year"')
    expect(source).toContain('data-range-middle={modifiers.rangeMiddle || modifiers.range_middle || undefined}')
    expect(source).toContain('data-slot="calendar-week-number"')
    expect(source).toContain('dayContent?.(day, modifiers)')
    expect(source).toContain('context.navigate(event, day)')
  })

  it('renders the Carousel orientation, API, keyboard, autoplay, and RTL API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('carousel')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain("from 'embla-carousel'")
    expect(source).toContain('export interface CarouselApi')
    expect(source).toContain("orientation?: 'horizontal' | 'vertical'")
    expect(source).toContain('opts?: EmblaOptionsType')
    expect(source).toContain('plugins?: EmblaPluginType[]')
    expect(source).toContain('setApi?: (api: CarouselApi) => void')
    expect(source).toContain('onSlideChange?: (index: number, count: number) => void')
    expect(source).toContain('autoplayMs?: number')
    expect(source).toContain("if (typeof window === 'undefined' || !root || !viewport.current || disposed) return")
    expect(source).toContain("root.dispatchEvent(new CustomEvent('carousel:select'")
    expect(source).toContain("else if (event.key === 'End') state.controller.setPage")
    expect(source).toContain('group-data-[orientation=vertical]/carousel:flex-col')
    expect(source).toContain("dir={state.direction()}")
  })

  it('renders the Combobox multiple, chips, clear, group, content, and popup API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('combobox')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('value?: Source<Selection<T>>')
    expect(source).toContain('multiple?: boolean')
    expect(source).toContain('autoHighlight?: boolean')
    expect(source).toContain('model.selectValue(value)')
    expect(source).toContain('showClear && (model.values().length')
    for (const exportedComponent of ['ComboboxContent', 'ComboboxEmpty', 'ComboboxGroup', 'ComboboxLabel', 'ComboboxSeparator', 'ComboboxChips', 'ComboboxChip', 'ComboboxChipsInput', 'ComboboxValue', 'ComboboxTrigger']) {
      expect(source).toContain(`export function ${exportedComponent}`)
    }
    expect(source).toContain('props.multiple ? next : next[0]')
    expect(source).toContain('model.contains(value)')
    expect(source).toContain('model.register({')
    expect(source).toContain('model.hasMatches() ? null :')
  })

  it('renders the Input OTP controlled value, pattern, length, disabled, and required API used by website examples', () => {
    const source = renderRegistryEntryFiles(getBuiltinComponent('input-otp')!, DEFAULT_CONFIG).map(file => file.content).join('\n')
    expect(source).toContain('unstable_OneTimePasswordField as OTP')
    expect(source).toContain('maxLength?: number')
    expect(source).toContain('pattern?: RegExp | string')
    expect(source).toContain('required={rules.props.required}')
    expect(source).toContain('onComplete?: (value: string) => void')
    expect(source).toContain('<OTP.HiddenInput />')
    expect(source).toContain('sanitizeValue={rules.sanitize}')
  })

  it('uses the published Radix umbrella for every primitive-backed component', () => {
    expect(RUNTIME_DEPENDENCIES).toContain('@fictjs/radix-ui')
    expect(RUNTIME_DEPENDENCIES).not.toContain('@fictjs/ui-primitives')

    for (const entry of builtinComponents) {
      const source = renderRegistryEntryFiles(entry, DEFAULT_CONFIG)
        .map(file => file.content)
        .join('\n')

      expect(entry.dependencies, entry.name).not.toContain('@fictjs/ui-primitives')
      expect(source, entry.name).not.toContain("from '@fictjs/ui-primitives'")

      if (source.includes("from '@fictjs/radix-ui'")) {
        expect(entry.dependencies, entry.name).toContain('@fictjs/radix-ui')
      }
      if (entry.dependencies.includes('@fictjs/radix-ui')) {
        expect(source, entry.name).toContain("from '@fictjs/radix-ui'")
      }
    }
  })

  it('supports every Button API used by the website examples', () => {
    const entry = getBuiltinComponent('button')
    expect(entry?.dependencies).toContain('@fictjs/radix-ui')

    const source = renderRegistryEntryFiles(entry!, DEFAULT_CONFIG)
      .map(file => file.content)
      .join('\n')
    for (const size of ['xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg']) {
      expect(source).toContain(`${size.includes('-') ? `'${size}'` : size}:`)
    }
    expect(source).toContain('asChild?: false')
    expect(source).toContain('asChild: true')
    expect(source).toContain('<Slot.Root')
    expect(source).toContain("data-slot='button'")
  })
})
