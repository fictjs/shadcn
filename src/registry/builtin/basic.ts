import type { RegistryEntry } from '../types'
import { renderTarget } from './source-template'

export const basicComponentRegistry: RegistryEntry[] = [
  {
    name: 'button',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Accessible button with variants',
    dependencies: ['@fictjs/radix-ui', 'class-variance-authority'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/button.tsx',
        content: context => `import { createMemo, type JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '${context.imports.cn}'

${renderTarget}

const buttonVariants = cva(
  ['group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0', 'cn-button gap-2 rounded-md text-sm font-medium transition-colors [&_svg:not([class*=size-])]:size-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring'],
  {
    variants: {
      variant: {
        default: 'cn-button-variant-default bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive: 'cn-button-variant-destructive bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline: 'cn-button-variant-outline border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary: 'cn-button-variant-secondary bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'cn-button-variant-ghost hover:bg-accent hover:text-accent-foreground',
        link: 'cn-button-variant-link text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'cn-button-size-default h-9 px-4 py-2',
        xs: 'cn-button-size-xs h-6 rounded-md px-2 text-xs',
        sm: 'cn-button-size-sm h-8 rounded-md px-3 text-xs',
        lg: 'cn-button-size-lg h-10 rounded-md px-8',
        icon: 'cn-button-size-icon h-9 w-9',
        'icon-xs': 'cn-button-size-icon-xs h-6 w-6 rounded-md',
        'icon-sm': 'cn-button-size-icon-sm h-8 w-8 rounded-md',
        'icon-lg': 'cn-button-size-icon-lg h-10 w-10 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

type PressProps<T extends 'button' | 'div'> = {
  isDisabled?: boolean
  onPress?: JSX.IntrinsicElements[T]['onClick']
}

type DefaultButtonProps = VariantProps<typeof buttonVariants> & (
  | (JSX.IntrinsicElements['button'] & PressProps<'button'> & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & PressProps<'div'> & { asChild: true; disabled?: boolean })
)

type RenderButtonProps = VariantProps<typeof buttonVariants> & Parameters<typeof Slot.Root>[0] & PressProps<'div'> & Required<RenderTarget> & {
  asChild?: false
  nativeButton?: boolean
  disabled?: boolean
  type?: JSX.IntrinsicElements['button']['type']
}
export type ButtonProps = DefaultButtonProps | RenderButtonProps

function pressHandler<E extends Event>(click?: (event: E) => void, press?: (event: E) => void) {
  if (!press) return click
  return (event: E) => {
    click?.(event)
    if (!event.defaultPrevented) press(event)
  }
}

function preventPress(event: Event) {
  event.preventDefault()
  event.stopPropagation()
}

function RenderButton(props: RenderButtonProps) {
  const {
    render, nativeButton = true, asChild, class: classProp, className = classProp, variant = 'default', size = 'default',
    children, onPress, onClick, isDisabled, disabled = isDisabled, tabIndex, onClickCapture, ...rest
  } = props
  const styles = cn(buttonVariants({ variant, size }), className)
  if (nativeButton || render == null) {
    return (
      <Slot.Root class={styles} data-slot='button' data-variant={variant} data-size={size} {...rest}
        {...{ disabled }} tabIndex={disabled ? -1 : tabIndex} aria-disabled={disabled || undefined}
        onClickCapture={disabled ? preventPress : onClickCapture} onClick={pressHandler(onClick, onPress)}
      >{renderChild(render ?? <button />, () => children)}</Slot.Root>
    )
  }
  const { type, onKeyDown, onKeyUp, ...host } = rest
  return (
    <Slot.Root
      class={styles} data-slot='button' data-variant={variant} data-size={size}
      role='button' tabIndex={disabled ? -1 : tabIndex ?? 0} aria-disabled={disabled || undefined}
      {...host}
      onClick={pressHandler(onClick, onPress)}
      onClickCapture={disabled ? preventPress : onClickCapture}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (event.defaultPrevented || disabled || event.target !== event.currentTarget) return
        if (event.key === ' ') event.preventDefault()
        if (event.key === 'Enter' && !event.currentTarget.matches('a[href], button')) {
          event.preventDefault()
          event.currentTarget.click()
        }
      }}
      onKeyUp={event => {
        onKeyUp?.(event)
        if (event.key === ' ' && !event.defaultPrevented && !disabled && event.target === event.currentTarget) event.currentTarget.click()
      }}
    >{renderChild(render, () => children)}</Slot.Root>
  )
}

type NativeButtonProps = Extract<DefaultButtonProps, { asChild?: false }>
type SlottedButtonProps = Extract<DefaultButtonProps, { asChild: true }>

function NativeButton(props: NativeButtonProps) {
  const { asChild, class: classProp, className = classProp, variant = 'default', size = 'default',
    onPress, onClick, disabled, isDisabled, ...rest } = props
  return <button class={cn(buttonVariants({ variant, size }), className)} data-slot='button' data-variant={variant} data-size={size}
    disabled={disabled ?? isDisabled} onClick={pressHandler(onClick, onPress)} {...rest} />
}

function SlottedButton(props: SlottedButtonProps) {
  const { asChild, class: classProp, className = classProp, variant = 'default', size = 'default',
    onPress, onClick, onClickCapture, isDisabled, disabled = isDisabled, tabIndex, ...rest } = props
  return <Slot.Root class={cn(buttonVariants({ variant, size }), className)} data-slot='button' data-variant={variant} data-size={size}
    {...{ disabled }} tabIndex={disabled ? -1 : tabIndex} aria-disabled={disabled || undefined}
    onClickCapture={disabled ? preventPress : onClickCapture} onClick={pressHandler(onClick, onPress)} {...rest} />
}

export function Button(props: DefaultButtonProps): JSX.Element
export function Button(props: RenderButtonProps): JSX.Element
export function Button(props: ButtonProps): JSX.Element
export function Button(props: ButtonProps) {
  // A wrapper may create a fresh props object on every aria or data change.
  // Only switch elements when the actual rendering mode changes.
  const host = createMemo(() => 'render' in props ? 'render' : props.asChild ? 'slot' : 'native')
  if (host() === 'render') return <RenderButton {...props as RenderButtonProps} />
  if (host() === 'slot') return <SlottedButton {...props as SlottedButtonProps} />
  return <NativeButton {...props as NativeButtonProps} />
}

export { buttonVariants }

export function LinkButton(props: JSX.IntrinsicElements['a'] & VariantProps<typeof buttonVariants>) {
  const { class: classProp, className = classProp, variant = 'default', size = 'default', ...rest } = props
  return <a data-slot='button' data-variant={variant} data-size={size} class={cn(buttonVariants({ variant, size }), className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'badge',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Small status badge with variants',
    dependencies: ['@fictjs/radix-ui', 'class-variance-authority'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/badge.tsx',
        content: context => `import type { JSX } from 'fict'
import { Slot } from '@fictjs/radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '${context.imports.cn}'

const badgeVariants = cva(
  ['group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none', 'cn-badge gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-[color,box-shadow] [&>svg]:size-3'],
  {
    variants: {
      variant: {
        default: 'cn-badge-variant-default border-transparent bg-primary text-primary-foreground hover:bg-primary/80',
        secondary: 'cn-badge-variant-secondary border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive: 'cn-badge-variant-destructive border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80',
        outline: 'cn-badge-variant-outline text-foreground',
        ghost: 'cn-badge-variant-ghost border-transparent hover:bg-accent hover:text-accent-foreground',
        link: 'cn-badge-variant-link border-transparent text-primary underline-offset-4 hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

${renderTarget}

type DefaultBadgeProps = VariantProps<typeof badgeVariants> & (
  | (JSX.IntrinsicElements['span'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true; render?: never })
)
type RenderBadgeProps = VariantProps<typeof badgeVariants> & Parameters<typeof Slot.Root>[0] & Required<RenderTarget> & { asChild?: false }
export type BadgeProps = DefaultBadgeProps | RenderBadgeProps

export function Badge(props: DefaultBadgeProps): JSX.Element
export function Badge(props: RenderBadgeProps): JSX.Element
export function Badge(props: BadgeProps): JSX.Element
export function Badge(props: BadgeProps) {
  if (props.asChild || 'render' in props) {
    const { asChild, render, class: classProp, className = classProp, variant = 'default', ...rest } = props
    const classValue = cn(badgeVariants({ variant }), className)
    return <Slot.Root class={classValue} data-slot='badge' data-variant={variant} {...rest}>{asChild ? props.children : renderChild(render ?? <span />, () => props.children)}</Slot.Root>
  }

  const { asChild, class: classProp, className = classProp, variant = 'default', ...rest } = props
  const classValue = cn(badgeVariants({ variant }), className)
  return <span class={classValue} data-slot='badge' data-variant={variant} {...rest} />
}

export { badgeVariants }
`,
      },
    ],
  },
  {
    name: 'card',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Card layout primitives',
    dependencies: [],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/card.tsx',
        content: context => `import type { JSX } from 'fict'
import { cn } from '${context.imports.cn}'

type DivProps = JSX.IntrinsicElements['div']
type HeadingProps = JSX.IntrinsicElements['h3']
type ParagraphProps = JSX.IntrinsicElements['p']
type CardProps = DivProps & { size?: 'default' | 'sm' }

export function Card(props: CardProps) {
  const { class: classProp, className = classProp, size = 'default', ...rest } = props
  return <div data-slot='card' data-size={size} class={cn('group/card flex min-w-0 flex-col has-data-[slot=card-footer]:pb-0', 'cn-card gap-(--card-spacing) rounded-xl border bg-card py-(--card-spacing) text-sm text-card-foreground shadow-sm has-[>img:first-child]:pt-0 [--card-spacing:--spacing(4)] data-[size=sm]:[--card-spacing:--spacing(3)]', className)} {...rest} />
}

export function CardHeader(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-header' class={cn('group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]', 'cn-card-header gap-1 rounded-t-xl px-(--card-spacing) [.border-b]:pb-(--card-spacing)', className)} {...rest} />
}

export function CardTitle(props: HeadingProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <h3 data-slot='card-title' class={cn('cn-font-heading', 'cn-card-title text-base leading-snug font-medium group-data-[size=sm]/card:text-sm', className)} {...rest} />
}

export function CardDescription(props: ParagraphProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <p data-slot='card-description' class={cn('cn-card-description text-sm text-muted-foreground', className)} {...rest} />
}

export function CardAction(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-action' class={cn('cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)} {...rest} />
}

export function CardContent(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-content' class={cn('cn-card-content px-(--card-spacing)', className)} {...rest} />
}

export function CardFooter(props: DivProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='card-footer' class={cn('flex items-center', 'cn-card-footer rounded-b-xl border-t bg-muted/50 p-(--card-spacing)', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'separator',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Visual separator based on primitives',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/separator.tsx',
        content: context => `import { Separator as SeparatorPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

type SeparatorProps = Parameters<typeof SeparatorPrimitive.Root>[0] & { asChild?: boolean }

export function Separator(props: SeparatorProps) {
  const { class: classProp, className = classProp, orientation = 'horizontal', decorative = true, ...rest } = props
  const vertical = () => (typeof orientation === 'function' ? orientation() : orientation) === 'vertical'
  return (
    <SeparatorPrimitive.Root data-slot='separator'
      decorative={decorative}
      orientation={orientation}
      class={cn('shrink-0 bg-border', 'cn-separator', vertical() ? 'cn-separator-vertical h-full w-px' : 'cn-separator-horizontal h-px w-full', className)}
      {...rest}
    />
  )
}
`,
      },
    ],
  },
  {
    name: 'avatar',
    version: '0.8.0',
    type: 'ui-component',
    description: 'Avatar primitives with badges, sizes, and groups',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/avatar.tsx',
        content: context => `import { createContext, onDestroy, useContext, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { Avatar as AvatarPrimitive, Slot } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

type AvatarProps = { size?: 'default' | 'sm' | 'lg' } & (
  | (JSX.IntrinsicElements['span'] & { asChild?: false })
  | (Parameters<typeof Slot.Root>[0] & { asChild: true })
)

// Keep the two host ref types paired with their respective spreads.
function splitAvatarProps(props: AvatarProps) {
  if (props.asChild) {
    const { asChild, class: classProp, className = classProp, size = 'default', ...rest } = props
    return { asChild, className, size, rest }
  }
  const { asChild, class: classProp, className = classProp, size = 'default', ...rest } = props
  return { asChild, className, size, rest }
}

// The primitive recognizes its direct image and fallback children by identity.
// Carry the same state through the styled wrappers and conditional children.
const AvatarContext = createContext<{
  loaded: () => boolean
  update(image: object, loaded: boolean): void
} | null>(null)

export function Avatar(props: AvatarProps) {
  const { asChild, className, size, rest } = splitAvatarProps(props)
  const loaded = createSignal(false)
  const images = new Set<object>()
  function update(image: object, ready: boolean) {
    if (ready) images.add(image)
    else images.delete(image)
    loaded(images.size > 0)
  }
  const classValue = cn(
    'group/avatar relative flex shrink-0 select-none rounded-full',
    size === 'sm' ? 'size-6' : size === 'lg' ? 'size-10' : 'size-8',
    'cn-avatar',
    className,
  )
  return (
    <AvatarContext.Provider value={{ loaded, update }}>
      {asChild ? (
        <Slot.Root data-slot='avatar' data-size={size} class={classValue} {...rest} />
      ) : (
        <span data-slot='avatar' data-size={size} class={classValue} {...rest} />
      )}
    </AvatarContext.Provider>
  )
}

type AvatarImageProps = Parameters<typeof AvatarPrimitive.Image>[0]

export function AvatarImage(props: AvatarImageProps) {
  const { class: classProp, className = classProp, onLoadingStatusChange, ...rest } = props
  const context = useContext(AvatarContext)
  const image = {}
  onDestroy(() => context?.update(image, false))
  return (
    <AvatarPrimitive.Image
      data-slot='avatar-image'
      class={cn('aspect-square size-full rounded-full object-cover', 'cn-avatar-image', className)}
      {...rest}
      onLoadingStatusChange={status => {
        context?.update(image, status === 'loaded')
        onLoadingStatusChange?.(status)
      }}
    />
  )
}

export function AvatarFallback(props: Parameters<typeof AvatarPrimitive.Fallback>[0]) {
  const { class: classProp, className = classProp, ...rest } = props
  const context = useContext(AvatarContext)
  return (
    <>
      {context?.loaded() ? null : (
        <AvatarPrimitive.Fallback
          data-slot='avatar-fallback'
          class={cn('flex size-full items-center justify-center rounded-full bg-muted text-sm group-data-[size=sm]/avatar:text-xs', 'cn-avatar-fallback', className)}
          {...rest}
        />
      )}
    </>
  )
}

export function AvatarBadge(props: JSX.IntrinsicElements['span']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <span data-slot='avatar-badge' class={cn('absolute bottom-0 end-0 z-10 inline-flex size-2.5 items-center justify-center rounded-full ring-2 ring-background [&_svg]:size-2', 'cn-avatar-badge', className)} {...rest} />
}

export function AvatarGroup(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='avatar-group' class={cn('cn-avatar-group group/avatar-group flex -space-x-2 rtl:space-x-reverse *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background', className)} {...rest} />
}

export function AvatarGroupCount(props: JSX.IntrinsicElements['div']) {
  const { class: classProp, className = classProp, ...rest } = props
  return <div data-slot='avatar-group-count' class={cn('relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs ring-2 ring-background [&_svg]:size-4', 'cn-avatar-group-count', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'aspect-ratio',
    version: '0.2.0',
    type: 'ui-component',
    description: 'Aspect ratio primitive wrapper',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/aspect-ratio.tsx',
        content: () => `import { AspectRatio as AspectRatioPrimitive } from '@fictjs/radix-ui'

export function AspectRatio(props: Parameters<typeof AspectRatioPrimitive.Root>[0]) {
  return <AspectRatioPrimitive.Root data-slot='aspect-ratio' {...props} />
}
`,
      },
    ],
  },
  {
    name: 'skeleton',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Skeleton placeholder',
    dependencies: [],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/skeleton.tsx',
        content: context => `import type { JSX } from 'fict'
import { cn } from '${context.imports.cn}'

type SkeletonProps = JSX.IntrinsicElements['div']

export function Skeleton(props: SkeletonProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <div
      aria-hidden='true'
      data-slot='skeleton'
      class={cn('animate-pulse rounded-md bg-muted', 'cn-skeleton', className)}
      {...rest}
    />
  )
}
`,
      },
    ],
  },
  {
    name: 'label',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Form label wrapper',
    dependencies: ['@fictjs/radix-ui'],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/label.tsx',
        content: context => `import { Label as LabelPrimitive } from '@fictjs/radix-ui'

import { cn } from '${context.imports.cn}'

type LabelProps = Parameters<typeof LabelPrimitive.Root>[0]

export function Label(props: LabelProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return <LabelPrimitive.Root data-slot='label' class={cn('flex items-center gap-2 leading-none select-none peer-disabled:opacity-50 peer-disabled:cursor-not-allowed', 'cn-label text-sm font-medium', className)} {...rest} />
}
`,
      },
    ],
  },
  {
    name: 'input',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Styled text input',
    dependencies: [],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/input.tsx',
        content: context => `import type { JSX } from 'fict'
import { cn } from '${context.imports.cn}'

type InputProps = JSX.IntrinsicElements['input']

export function Input(props: InputProps) {
  const { class: classProp, className = classProp, type = 'text', ...rest } = props
  return (
    <input data-slot='input'
      type={type}
      class={cn(
        'w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50', 'cn-input flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:text-sm file:font-medium md:text-sm',
        className,
      )}
      {...rest}
    />
  )
}
`,
      },
    ],
  },
  {
    name: 'textarea',
    version: '0.7.0',
    type: 'ui-component',
    description: 'Styled textarea',
    dependencies: [],
    registryDependencies: [],
    files: [
      {
        path: '{{componentsDir}}/textarea.tsx',
        content: context => `import type { JSX } from 'fict'
import { cn } from '${context.imports.cn}'

type TextareaProps = JSX.IntrinsicElements['textarea']

export function Textarea(props: TextareaProps) {
  const { class: classProp, className = classProp, ...rest } = props
  return (
    <textarea data-slot='textarea'
      class={cn(
        'flex w-full min-w-0 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50', 'cn-textarea min-h-20 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm',
        className,
      )}
      {...rest}
    />
  )
}
`,
      },
    ],
  },
]
