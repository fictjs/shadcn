import { describe, expect, it } from 'vitest'
import { applyRtlMapping, transformDirection } from '../packages/registry/src/transform'

describe('RTL token and Fict source migration', () => {
  it.each([
    ['ml-4 -mr-px pl-2 pr-4 text-left float-right clear-left', 'ms-4 -me-px ps-2 pe-4 text-start float-end clear-start'],
    ['rounded-r rounded-tl-lg rounded-tr-sm rounded-bl-none rounded-br-[5px]', 'rounded-e rounded-ss-lg rounded-se-sm rounded-es-none rounded-ee-[5px]'],
    ['border-r border-l-4 border-red-300 border-lime-50 border-blue-100', 'border-e border-s-4 border-red-300 border-lime-50 border-blue-100'],
    ['-left-1/2 !right-px inset-r-0 -scroll-mr-4 scroll-pl-1', '-start-1/2 !end-px inset-inline-end-0 -scroll-me-4 scroll-ps-1'],
    [' [&:hover]:-left-[3px]  [@media(width>500px)]:text-right!', ' [&:hover]:-start-[3px]  [@media(width>500px)]:text-end!'],
    ['dark:origin-top-right md:origin-left cn-rtl-flip', 'dark:origin-top-end md:origin-start rtl:rotate-180'],
    ['data-[side=left]:right-0 data-[side=right]:-left-4 data-[side=left]:pl-1', 'data-[side=left]:right-0 data-[side=right]:-left-4 data-[side=left]:ps-1'],
    ['data-[side=inline-start]:slide-in-from-right-2/50 data-[side=inline-end]:slide-out-to-left', 'data-[side=inline-start]:slide-in-from-end-2/50 data-[side=inline-end]:slide-out-to-start'],
    ['hover:translate-x-1/2 -translate-x-px', 'hover:translate-x-1/2 rtl:hover:-translate-x-1/2 -translate-x-px rtl:translate-x-px'],
    ['cursor-w-resize md:space-x-4 divide-x-2', 'cursor-w-resize rtl:cursor-e-resize md:space-x-4 rtl:md:space-x-reverse divide-x-2 rtl:divide-x-reverse'],
    ['space-x-reverse divide-x-reverse divide-y md:rtl:ml-2 ltr:pl-1', 'space-x-reverse divide-x-reverse divide-y md:rtl:ml-2 ltr:pl-1'],
    ['bg-[url(https://example.com/left-0)] [--direction:left] ml-2\nmr-4', 'bg-[url(https://example.com/left-0)] [--direction:left] ms-2\nme-4'],
  ])('maps %s without duplicating overrides on a second pass', (input, expected) => {
    expect(applyRtlMapping(input)).toBe(expected)
    expect(applyRtlMapping(expected)).toBe(expected)
  })

  it('edits class and variant literals without reprinting code or rewriting business strings', () => {
    const source = [
      '/* left-4 */ const side = "left-4"',
      'const x = cva("ml-4", { variants: { align: { "ml-4": "text-right" } },',
      '  defaultVariants: { align: "ml-4" }, compoundVariants: [{align: "ml-4", class: "pl-2"}] })',
      'const props = mergeProps({ class: "mr-2", text: "mr-2" }, { className: cn(enabled && "pl-1") })',
      'const node = <div class={cn(side === "ml-4" ? "ml-auto" : "mr-auto", { "left-4": pinned })}>',
      '  <Icon className=\'cn-rtl-flip\' />',
      '  <Calendar classNames={{ root: "text-left", day: cn("border-r") }} />',
      '  <input class="pr-4" placeholder="pr-4" data-side="right" />',
      '  <span class={`left-${size}`}>left-4</span>',
      '</div>',
    ].join('\r\n')
    const output = transformDirection(source)
    expect(output).toContain('/* left-4 */ const side = "left-4"')
    expect(output).toContain('cva("ms-4", { variants: { align: { "ml-4": "text-end" } }')
    expect(output).toContain('defaultVariants: { align: "ml-4" }, compoundVariants: [{align: "ml-4", class: "ps-2"}]')
    expect(output).toContain('mergeProps({ class: "me-2", text: "mr-2" }, { className: cn(enabled && "ps-1") })')
    expect(output).toContain('cn(side === "ml-4" ? "ms-auto" : "me-auto", { "start-4": pinned })')
    expect(output).toContain("<Icon className='rtl:rotate-180' />")
    expect(output).toContain('classNames={{ root: "text-start", day: cn("border-e") }}')
    expect(output).toContain('<input class="pe-4" placeholder="pr-4" data-side="right" />')
    expect(output).toContain('<span class={`left-${size}`}>left-4</span>\r\n')
    expect(transformDirection(source, false)).toBe(source)
    expect(transformDirection(output)).toBe(output)
  })

  it('emits working Tailwind 4 fallbacks for logical origin, inset and animation classes', () => {
    const output = transformDirection('<div class="origin-top-right inset-l-2 data-[side=inline-end]:slide-in-from-left-2" />')
    expect(output).toBe('<div class="origin-top-right rtl:origin-top-left start-2 data-[side=inline-end]:slide-in-from-left-2 rtl:data-[side=inline-end]:slide-in-from-right-2" />')
    expect(transformDirection(output)).toBe(output)
  })

  it('limits side edits to menus with support for logical sides', () => {
    const output = transformDirection(`
      function ContextMenuContent({ side = "right" }) {
        function local({ side = 'left' }) { return side }
        return <ContextMenuContent side={side} />
      }
      const ui = <><DropdownMenuSubContent side='right' /><ContextMenuSubContent side={"left"} />
        <SheetContent side="left" /><Sidebar side="right" /></>`)
    expect(output).toContain('ContextMenuContent({ side = "inline-end" })')
    expect(output).toContain("function local({ side = 'left' })")
    expect(output).toContain("<DropdownMenuSubContent side='inline-end' />")
    expect(output).toContain('<ContextMenuSubContent side={"inline-start"} />')
    expect(output).toContain('<SheetContent side="left" /><Sidebar side="right" />')
  })
})
