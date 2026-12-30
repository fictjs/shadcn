import { AppWindow, Code } from 'lucide'
import { Icon } from '@/components/ui/icon'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

function AppWindowIcon() {
  return <Icon icon={AppWindow} size={16} />
}

function CodeIcon() {
  return <Icon icon={Code} size={16} />
}

export default function TabsIconsExample() {
  return (
    <Tabs defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview"><AppWindowIcon />Preview</TabsTrigger>
        <TabsTrigger value="code"><CodeIcon />Code</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
