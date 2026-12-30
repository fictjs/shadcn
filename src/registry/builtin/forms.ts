import comboboxPrimitive from '../../../packages/primitives/src/combobox.ts?raw'
import comboboxSource from '../../../templates/combobox.tsx?raw'
import selectSource from '../../../templates/select.tsx?raw'
import formSource from '../../../templates/form.tsx?raw'
import { componentSource, sourceFile } from './source-template'
import { booleanSelection } from './boolean-selection'
import { groupSelection } from './group-selection'
import type { RegistryEntry } from '../types'

export const formComponentRegistry: RegistryEntry[] = [
  {
    name: 'checkbox',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Checkbox primitive wrapper',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['component-icons'],
    files: [
      {
        path: '{{componentsDir}}/checkbox.tsx',
        content: context => `import type { JSX } from 'fict'
import { Checkbox as CheckboxPrimitive } from '@fictjs/radix-ui'
import { CheckIcon, MinusIcon } from '${context.aliasFor(context.config.libDir + '/component-icons')}'

import { cn } from '${context.imports.cn}'

type NativeProps = Parameters<typeof CheckboxPrimitive.Root>[0]
${booleanSelection('Checkbox')}

type CheckboxOptions = {
  isDisabled?: NativeProps['disabled']
  isInvalid?: boolean
  indeterminate?: Selected
  isIndeterminate?: Selected
  indicatorClass?: string
}

type CheckboxProps = CheckboxOptions & SelectionProps
export function Checkbox(props: CheckboxOptions & SelectedProps): JSX.Element
export function Checkbox(props: CheckboxOptions & NativeSelectionProps): JSX.Element
export function Checkbox(props: CheckboxProps): JSX.Element
export function Checkbox(props: CheckboxProps) {
  const events = selectionEvents(props)
  const {
    class: classProp, className = classProp, indicatorClass, children,
    isSelected, defaultSelected, isIndeterminate, isDisabled, isInvalid, onChange, onCheckedChange,
    checked = isSelected, indeterminate = isIndeterminate, disabled, defaultChecked, ...rest
  } = props
  const state = () => {
    if (typeof indeterminate === 'function' ? indeterminate() : indeterminate) return 'indeterminate' as const
    return typeof checked === 'function' ? checked() : checked
  }

  return (
    <CheckboxPrimitive.Root data-slot='checkbox' checked={state}
      defaultChecked={defaultChecked ?? defaultSelected} disabled={disabled ?? isDisabled}
      aria-invalid={isInvalid} {...events}
      class={cn(
        'group/checkbox peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        'cn-checkbox',
        className,
      )}
      {...rest}
    >
      <CheckboxPrimitive.Indicator data-slot='checkbox-indicator' class={cn('flex items-center justify-center text-[10px]', 'cn-checkbox-indicator', indicatorClass)}>
        {children ?? (
          <>
            <CheckIcon class='size-3.5 group-data-[state=indeterminate]/checkbox:hidden' />
            <MinusIcon class='hidden size-3.5 group-data-[state=indeterminate]/checkbox:inline' />
          </>
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
`,
      },
    ],
  },
  {
    name: 'radio-group',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Radio group primitives with style wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['direction'],
    files: [
      {
        path: '{{componentsDir}}/radio-group.tsx',
        content: context => `import type { JSX } from 'fict'
import { RadioGroup as RadioGroupPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'
import { useRootDirection } from '${context.uiImport('direction')}'

type NativeProps = Parameters<typeof RadioGroupPrimitive.Root>[0]
type SharedProps = Omit<NativeProps, 'onChange'> & {
  asChild?: boolean
  isDisabled?: NativeProps['disabled']
  isInvalid?: boolean
}
type ValueProps = SharedProps & {
  onValueChange?: never
  onChange?: NativeProps['onValueChange']
} & ({ value: NonNullable<NativeProps['value']> } | { defaultValue: NonNullable<NativeProps['defaultValue']> })
type EventProps = SharedProps & Pick<NativeProps, 'onChange'> & (
  | { onValueChange: NonNullable<NativeProps['onValueChange']> }
  | { value?: undefined; defaultValue?: undefined }
)
type GroupProps = ValueProps | EventProps | (SharedProps & { onChange?: never })
type ItemProps = Parameters<typeof RadioGroupPrimitive.Item>[0] & {
  indicatorClass?: string
  isDisabled?: NativeProps['disabled']
}

function radioEvents(props: GroupProps) {
  if (!props.onChange) return { get onValueChange() { return props.onValueChange } }
  if (!props.onValueChange && (props.value !== undefined || props.defaultValue !== undefined)) {
    return { get onValueChange() { return props.onChange } }
  }
  return { get onValueChange() { return props.onValueChange }, get onChange() { return props.onChange } }
}

export function RadioGroup(props: ValueProps): JSX.Element
export function RadioGroup(props: EventProps): JSX.Element
export function RadioGroup(props: GroupProps): JSX.Element
export function RadioGroup(props: GroupProps) {
  const direction = useRootDirection(() => props.dir)
  const events = radioEvents(props)
  const { class: classProp, className = classProp, disabled, isDisabled, isInvalid, onChange, onValueChange, ...rest } = props
  return <RadioGroupPrimitive.Root data-slot='radio-group' class={cn('grid gap-2', 'cn-radio-group', className)}
    disabled={disabled ?? isDisabled} aria-invalid={isInvalid} {...events} {...rest} dir={direction()} />
}

export function RadioGroupItem(props: ItemProps) {
  const { class: classProp, className = classProp, indicatorClass, children, disabled, isDisabled, ...rest } = props
  return (
    <RadioGroupPrimitive.Item data-slot='radio-group-item' disabled={disabled ?? isDisabled}
      class={cn(
        'aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        'cn-radio-group-item',
        className,
      )}
      {...rest}
    >
      <RadioGroupPrimitive.Indicator data-slot='radio-group-indicator' class={cn('relative flex items-center justify-center data-[state=unchecked]:hidden', 'cn-radio-group-indicator', indicatorClass)}>
        {children ?? <span class='cn-radio-group-indicator-icon block h-2.5 w-2.5 rounded-full bg-current' />}
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}
`,
      },
    ],
  },
  {
    name: 'switch',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Switch primitive wrapper',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/switch.tsx',
        content: context => `import type { JSX } from 'fict'
import { Switch as SwitchPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

type NativeProps = Parameters<typeof SwitchPrimitive.Root>[0]
${booleanSelection('Switch')}

type SwitchOptions = {
  isDisabled?: NativeProps['disabled']
  isInvalid?: boolean
  thumbClass?: string
  size?: 'default' | 'sm'
}

type SwitchProps = SwitchOptions & SelectionProps
export function Switch(props: SwitchOptions & SelectedProps): JSX.Element
export function Switch(props: SwitchOptions & NativeSelectionProps): JSX.Element
export function Switch(props: SwitchProps): JSX.Element
export function Switch(props: SwitchProps) {
  const events = selectionEvents(props)
  const {
    class: classProp, className = classProp, thumbClass, size = 'default',
    isSelected, defaultSelected, isDisabled, isInvalid, onChange, onCheckedChange,
    checked, defaultChecked, disabled, ...rest
  } = props
  return (
    <SwitchPrimitive.Root data-slot='switch'
      checked={checked ?? isSelected} defaultChecked={defaultChecked ?? defaultSelected}
      disabled={disabled ?? isDisabled} aria-invalid={isInvalid} {...events}
      data-size={size}
      class={cn(
        'peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent bg-input transition-colors data-[state=checked]:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-4 w-7' : 'h-5 w-9',
        'cn-switch',
        className,
      )}
      {...rest}
    >
      <SwitchPrimitive.Thumb data-slot='switch-thumb'
        class={cn(
          'pointer-events-none block rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=unchecked]:translate-x-0',
          size === 'sm'
            ? 'h-3 w-3 data-[state=checked]:translate-x-3 rtl:data-[state=checked]:-translate-x-3'
            : 'h-4 w-4 data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-4',
          'cn-switch-thumb',
          thumbClass,
        )}
      />
    </SwitchPrimitive.Root>
  )
}
`,
      },
    ],
  },
  componentSource('select', 'Searchable select menus with bounded scrolling and accessible options', selectSource, {
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['component-icons', 'direction', 'overlay-branches'],
  }),
  componentSource('combobox', 'Filterable combobox with controlled value and open state', comboboxSource, {
    dependencies: ['@fictjs/id', '@fictjs/floating-ui-dom'],
    registryDependencies: ['component-icons', 'render-element', 'direction'],
    files: [sourceFile('{{libDir}}/primitives/combobox.ts', comboboxPrimitive)],
  }),
  {
    name: 'slider',
    version: '0.8.0',
    type: 'ui-component',
    description: 'Slider primitive wrapper',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['direction'],
    files: [
      {
        path: '{{componentsDir}}/slider.tsx',
        content: context => `import type { JSX } from 'fict'
import { Slider as SliderPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'
import { useRootDirection } from '${context.uiImport('direction')}'

type NativeProps = Parameters<typeof SliderPrimitive.Root>[0]
type SharedProps = Omit<NativeProps, 'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit' | 'onChange'> & {
  minValue?: NativeProps['min']
  maxValue?: NativeProps['max']
  isDisabled?: NativeProps['disabled']
}
type Scalar = number | (() => number)
type ScalarProps = SharedProps & {
  value?: Scalar
  defaultValue?: Scalar
  onChange?: (value: number) => void
  onChangeEnd?: (value: number) => void
  onValueChange?: (value: number) => void
  onValueCommit?: (value: number) => void
} & ({ value: Scalar } | { defaultValue: Scalar })
type RangeProps = SharedProps & Pick<NativeProps, 'value' | 'defaultValue' | 'onValueChange' | 'onValueCommit'> & {
  onChange?: NativeProps['onValueChange']
  onChangeEnd?: NativeProps['onValueCommit']
}
type SliderProps = ScalarProps | RangeProps

function read(value: SliderProps['value']) {
  return typeof value === 'function' ? value() : value
}

function sliderValues(value: SliderProps['value']) {
  const current = read(value)
  return typeof current === 'number' ? [current] : current
}

function scalar(props: SliderProps): props is ScalarProps {
  return typeof (read(props.value) ?? read(props.defaultValue)) === 'number'
}

export function Slider(props: ScalarProps): JSX.Element
export function Slider(props: RangeProps): JSX.Element
export function Slider(props: SliderProps): JSX.Element
export function Slider(props: SliderProps) {
  const direction = useRootDirection(() => props.dir)
  const {
    class: classProp, className = classProp, children,
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, 'aria-invalid': invalid,
    min, max, minValue, maxValue, isDisabled, disabled = isDisabled, value, defaultValue,
    onChange, onChangeEnd, onValueChange, onValueCommit, ...rest
  } = props
  const values = () => sliderValues(value)
  const initial = () => sliderValues(defaultValue)
  const thumbCount = () => (values() ?? initial())?.length ?? 1
  const change = (next: number[]) => {
    if (scalar(props)) (props.onValueChange ?? props.onChange)?.(next[0]!)
    else (props.onValueChange ?? props.onChange)?.(next)
  }
  const commit = (next: number[]) => {
    if (scalar(props)) (props.onValueCommit ?? props.onChangeEnd)?.(next[0]!)
    else (props.onValueCommit ?? props.onChangeEnd)?.(next)
  }
  // A single track is named on its focusable thumb. Range sliders keep the
  // primitive's distinct per-thumb names and share the name of their group.
  const group = () => children != null || thumbCount() > 1
  const thumbName = group() ? {} : { 'aria-label': label, 'aria-labelledby': labelledBy }
  const inactive = () => typeof disabled === 'function' ? disabled() : disabled
  return (
    <SliderPrimitive.Root data-slot='slider'
      min={min ?? minValue} max={max ?? maxValue} disabled={disabled}
      value={values} defaultValue={initial}
      onValueChange={change} onValueCommit={commit}
      role={group() && (label || labelledBy) ? 'group' : undefined}
      aria-label={group() ? label : undefined}
      aria-labelledby={group() ? labelledBy : undefined}
      class={cn('relative flex w-full touch-none select-none items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col', 'cn-slider', className)}
      {...rest}
      dir={direction()}
    >
      {children ?? (
        <>
          <SliderPrimitive.Track data-slot='slider-track' class={cn('relative h-1.5 w-full grow overflow-hidden rounded-full bg-primary/20 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5', 'cn-slider-track')}>
            <SliderPrimitive.Range data-slot='slider-range' class={cn('absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full', 'cn-slider-range')} />
          </SliderPrimitive.Track>
          {Array.from({ length: thumbCount() }, (_, index) => (
            <SliderPrimitive.Thumb
              data-slot='slider-thumb'
              key={index}
              {...thumbName}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              aria-disabled={inactive() || undefined}
              class={cn('block h-4 w-4 rounded-full border border-primary/50 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50', 'cn-slider-thumb')}
            />
          ))}
        </>
      )}
    </SliderPrimitive.Root>
  )
}
`,
      },
    ],
  },
  {
    name: 'toggle',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Toggle primitive wrapper',
    dependencies: ['@fictjs/radix-ui', 'class-variance-authority'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/toggle.tsx',
        content: context => `import type { JSX } from 'fict'
import { Toggle as TogglePrimitive } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '${context.imports.cn}'

const toggleVariants = cva(
  ['inline-flex items-center justify-center outline-none transition-colors disabled:opacity-50 disabled:pointer-events-none', 'cn-toggle rounded-md text-sm font-medium ring-offset-background hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring data-[state=on]:bg-accent data-[state=on]:text-accent-foreground'],
  {
    variants: {
      variant: {
        default: 'cn-toggle-variant-default bg-transparent',
        outline: 'cn-toggle-variant-outline border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'cn-toggle-size-default h-9 px-3',
        sm: 'cn-toggle-size-sm h-8 px-2.5',
        lg: 'cn-toggle-size-lg h-10 px-3.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type NativeProps = Parameters<typeof TogglePrimitive.Root>[0]
${booleanSelection('Toggle')}

type ToggleOptions = VariantProps<typeof toggleVariants> & {
  isDisabled?: NativeProps['disabled']
}

type ToggleProps = ToggleOptions & SelectionProps
export function Toggle(props: ToggleOptions & SelectedProps): JSX.Element
export function Toggle(props: ToggleOptions & NativeSelectionProps): JSX.Element
export function Toggle(props: ToggleProps): JSX.Element
export function Toggle(props: ToggleProps) {
  const events = selectionEvents(props)
  const {
    class: classProp, className = classProp, variant = 'default', size = 'default', children,
    isSelected, defaultSelected, isDisabled, onChange, onPressedChange, pressed, defaultPressed, disabled, ...rest
  } = props
  return (
    <TogglePrimitive.Root pressed={pressed ?? isSelected} defaultPressed={defaultPressed ?? defaultSelected}
      disabled={disabled ?? isDisabled} {...events} data-slot='toggle' data-size={size} data-variant={variant} class={cn(toggleVariants({ variant, size }), className)} {...rest}>
      {children}
    </TogglePrimitive.Root>
  )
}

export { toggleVariants }
`,
      },
    ],
  },
  {
    name: 'toggle-group',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Toggle group wrappers',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: ['toggle', 'direction'],
    files: [
      {
        path: '{{componentsDir}}/toggle-group.tsx',
        content: context => `import { ToggleGroup as ToggleGroupPrimitive } from '@fictjs/radix-ui'
import { createContext, useContext } from 'fict'

import { cn } from '${context.imports.cn}'
import { useRootDirection } from '${context.uiImport('direction')}'
import { toggleVariants } from '${context.uiImport('toggle')}'

type NativeProps =
  | Omit<ToggleGroupPrimitive.ToggleGroupSingleProps, 'style'>
  | Omit<ToggleGroupPrimitive.ToggleGroupMultipleProps, 'style'>

${groupSelection('ToggleGroup')}

type GroupProps = SelectionProps & {
  class?: string
  className?: string
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
  spacing?: number
  style?: Record<string, string | number>
}

type ItemProps = Omit<Parameters<typeof ToggleGroupPrimitive.Item>[0], 'value' | 'id'> & KeyedItem & {
  isDisabled?: NativeProps['disabled']
  class?: string
  className?: string
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
}

type ToggleGroupContextValue = Pick<GroupProps, 'variant' | 'size' | 'spacing'>

const ToggleGroupContext = createContext<ToggleGroupContextValue>({ spacing: 2 })

export function ToggleGroup(props: GroupProps) {
  const direction = useRootDirection(() => props.dir)
  const mode = selection(props)
  const {
    class: classProp, className = classProp,
    children,
    variant,
    size,
    spacing = 2,
    orientation = 'horizontal',
    type, multiple, value, defaultValue, onValueChange,
    selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, disabled, isDisabled,
    style,
    ...rest
  } = props
  return (
    <ToggleGroupPrimitive.Root
      data-slot='toggle-group'
      disabled={disabled ?? isDisabled}
      data-orientation={orientation}
      orientation={orientation}
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      style={{ '--toggle-group-gap': \`${'${spacing * 0.25}'}rem\`, ...style }}
      class={cn(
        'group/toggle-group inline-flex w-fit items-center justify-center gap-[var(--toggle-group-gap)] rounded-md data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        'cn-toggle-group',
        className,
      )}
      {...rest}
      {...mode}
      dir={direction()}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

export function ToggleGroupItem(props: ItemProps) {
  const { class: classProp, className = classProp, variant = 'default', size = 'default', children, value, disabled, isDisabled, ...rest } = props
  const context = useContext(ToggleGroupContext)
  const resolvedVariant = context.variant ?? variant
  const resolvedSize = context.size ?? size
  return (
    <ToggleGroupPrimitive.Item
      data-slot='toggle-group-item'
      value={value ?? props.id!}
      disabled={disabled ?? isDisabled}
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      data-spacing={context.spacing ?? 0}
      class={cn(
        toggleVariants({ variant: resolvedVariant, size: resolvedSize }),
        'w-auto min-w-0 shrink-0 px-3 focus:z-10 focus-visible:z-10',
        'group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:not-first:border-s-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:not-first:border-t-0',
        'cn-toggle-group-item data-[spacing=0]:rounded-none data-[spacing=0]:shadow-none group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-md group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-md group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-md',
        className,
      )}
      {...rest}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}
`,
      },
    ],
  },
  componentSource('form', 'Form field structure wrappers', formSource, {
    dependencies: ['@fictjs/radix-ui', '@fictjs/id'],
  }),
]
