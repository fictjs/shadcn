import { createSignal } from 'fict/advanced'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function KeyedTabs() {
  const selected = createSignal('home')
  return (
    <div>
      <Tabs selectedKey={selected} onSelectionChange={key => selected(key)}>
        <TabsList aria-label="Primary">
          <TabsTrigger id="home">Home</TabsTrigger>
          <TabsTrigger id="blocked" isDisabled>Blocked</TabsTrigger>
          <TabsTrigger id="tasks">Tasks</TabsTrigger>
        </TabsList>
        <TabsContent id="home">Welcome</TabsContent>
        <TabsContent id="blocked">Unavailable</TabsContent>
        <TabsContent id="tasks">Check list</TabsContent>
      </Tabs>
      <output>{selected()}</output>
      <button onClick={() => selected('home')}>Reset</button>
      <Tabs defaultSelectedKey="two">
        <TabsList aria-label="Secondary">
          <TabsTrigger id="one">First</TabsTrigger>
          <TabsTrigger id="two">Second</TabsTrigger>
        </TabsList>
        <TabsContent id="one">Alpha</TabsContent>
        <TabsContent id="two">Beta</TabsContent>
      </Tabs>
    </div>
  )
}
