import { createSignal } from 'fict/advanced'
import { Accordion, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { DirectionProvider } from '@/components/ui/direction'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Menubar, MenubarMenu, MenubarTrigger } from '@/components/ui/menubar'
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from '@/components/ui/navigation-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

function Controls() {
  const items = ['One', 'Two', 'Three']
  return (
    <>
      <Accordion type="single" orientation="horizontal">
        {items.map(item => (
          <AccordionItem key={item} value={item}><AccordionTrigger>{item}</AccordionTrigger></AccordionItem>
        ))}
      </Accordion>
      <RadioGroup orientation="horizontal" defaultValue="One" aria-label="Delivery">
        {items.map(item => <RadioGroupItem key={item} value={item} aria-label={item} />)}
      </RadioGroup>
      <Tabs defaultValue="One">
        <TabsList>{items.map(item => <TabsTrigger key={item} value={item}>{item}</TabsTrigger>)}</TabsList>
      </Tabs>
      <ToggleGroup type="single">
        {items.map(item => <ToggleGroupItem key={item} value={item}>{item}</ToggleGroupItem>)}
      </ToggleGroup>
      <Menubar>
        {items.map(item => (
          <MenubarMenu key={item}><MenubarTrigger>{item}</MenubarTrigger></MenubarMenu>
        ))}
      </Menubar>
      <NavigationMenu viewport={false}>
        <NavigationMenuList>
          {items.map(item => (
            <NavigationMenuItem key={item}><NavigationMenuLink href={'#' + item}>{item}</NavigationMenuLink></NavigationMenuItem>
          ))}
        </NavigationMenuList>
      </NavigationMenu>
      <Select defaultValue="a">
        <SelectTrigger aria-label="Actions"><SelectValue /></SelectTrigger>
        <SelectContent side="inline-start" avoidCollisions={false}>
          <SelectItem value="a">Apply</SelectItem>
        </SelectContent>
      </Select>
      <Slider aria-label="Volume" defaultValue={[50]} />
      <InputOTP maxLength={2}>
        <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /></InputOTPGroup>
      </InputOTP>
      <ScrollArea class="size-12">Scroll</ScrollArea>
    </>
  )
}

export function DirectionControls() {
  const override = createSignal<'ltr' | undefined>('ltr')
  return (
    <>
      <div id="project-direction">
        <Controls />
        <div class="mx-auto w-48">
          <Popover placement="start">
            <PopoverTrigger>Tools</PopoverTrigger>
            <PopoverContent avoidCollisions={false}>Settings</PopoverContent>
          </Popover>
          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger>Hint</TooltipTrigger>
              <TooltipContent side="inline-start" avoidCollisions={false}>Help</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <HoverCard placement="end" openDelay={0} closeDelay={0}>
            <HoverCardTrigger render={<button />}>Profile</HoverCardTrigger>
            <HoverCardContent avoidCollisions={false}>Contact</HoverCardContent>
          </HoverCard>
        </div>
      </div>
      <DirectionProvider dir="ltr">
        <div id="provider-direction"><Controls /></div>
        <Tabs id="explicit-direction" dir="rtl" />
      </DirectionProvider>
      <RadioGroup id="dynamic-direction" dir={override} />
      <button onClick={() => override(undefined)}>Inherit project direction</button>
    </>
  )
}
