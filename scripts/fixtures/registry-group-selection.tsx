import { createSignal } from 'fict/advanced'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export default function GroupSelection() {
  const values = createSignal<string[]>(['one'])
  const ordered = createSignal<string[]>([])
  const selected = createSignal('left')
  const expanded = createSignal(new Set(['north']))
  const keyed = createSignal(new Set(['south']))
  const single = createSignal(new Set(['south']))
  return (
    <div>
      <Accordion multiple defaultValue={['one']} onValueChange={next => ordered(next)}>
        <AccordionItem value="one"><AccordionTrigger>First</AccordionTrigger><AccordionContent>A</AccordionContent></AccordionItem>
        <AccordionItem value="two"><AccordionTrigger>Second</AccordionTrigger><AccordionContent>B</AccordionContent></AccordionItem>
      </Accordion>
      <output id="ordered">{ordered().join(',')}</output>
      <Accordion value={values} onValueChange={next => values(next)}>
        <AccordionItem value="one"><AccordionTrigger>Alpha</AccordionTrigger><AccordionContent>C</AccordionContent></AccordionItem>
        <AccordionItem value="two"><AccordionTrigger>Beta</AccordionTrigger><AccordionContent>D</AccordionContent></AccordionItem>
      </Accordion>
      <ToggleGroup value={values()} onValueChange={next => values(next)}>
        <ToggleGroupItem value="one">One</ToggleGroupItem>
        <ToggleGroupItem value="two">Two</ToggleGroupItem>
      </ToggleGroup>
      <output id="selection">{values().join(',')}</output>
      <ToggleGroup multiple defaultValue={['a']} onValueChange={next => ordered(next)}>
        <ToggleGroupItem value="a">Bold</ToggleGroupItem>
        <ToggleGroupItem value="b">Italic</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" value={selected()} onValueChange={next => selected(next)}>
        <ToggleGroupItem value="left">Left</ToggleGroupItem>
        <ToggleGroupItem value="right">Right</ToggleGroupItem>
      </ToggleGroup>
      <Accordion allowsMultipleExpanded defaultExpandedKeys={['north']} onExpandedChange={keys => expanded(keys)}>
        <AccordionItem id="north"><AccordionTrigger>North</AccordionTrigger><AccordionContent>N</AccordionContent></AccordionItem>
        <AccordionItem id="south"><AccordionTrigger>South</AccordionTrigger><AccordionContent>S</AccordionContent></AccordionItem>
        <AccordionItem id="west" isDisabled><AccordionTrigger>West</AccordionTrigger><AccordionContent>W</AccordionContent></AccordionItem>
      </Accordion>
      <output id="expanded">{Array.from(expanded()).join(',')}</output>
      <ToggleGroup selectionMode="multiple" selectedKeys={keyed} onSelectionChange={keys => keyed(keys)}>
        <ToggleGroupItem id="bold">B</ToggleGroupItem>
        <ToggleGroupItem id="italic" isDisabled>I</ToggleGroupItem>
        <ToggleGroupItem value="south">S</ToggleGroupItem>
      </ToggleGroup>
      <output id="keyed">{Array.from(keyed()).join(',')}</output>
      <ToggleGroup defaultSelectedKeys={['south']} onSelectionChange={keys => single(keys)}>
        <ToggleGroupItem id="horizontal">Horizontal</ToggleGroupItem>
        <ToggleGroupItem value="south">Vertical</ToggleGroupItem>
      </ToggleGroup>
      <output id="single">{Array.from(single()).join(',')}</output>
      <ToggleGroup isDisabled><ToggleGroupItem id="blocked">Blocked</ToggleGroupItem></ToggleGroup>
      <button onClick={() => selected('left')}>Reset</button>
    </div>
  )
}
