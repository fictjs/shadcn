import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppWindowIcon, CodeIcon } from '@/lib/example-icons'

export default function TabsIconsExample() {
  return (
    <Tabs defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview"><AppWindowIcon size={16} />Preview</TabsTrigger>
        <TabsTrigger value="code"><CodeIcon size={16} />Code</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
