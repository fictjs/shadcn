import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function CodeBlockTabsExample() {
  const files = [
    { name: 'app.ts', language: 'ts', code: 'export const theme = "dark"' },
    { name: 'theme.css', language: 'css', code: '.dark { color-scheme: dark; }' },
  ]
  return (
    <Tabs defaultValue="app.ts" class="w-full max-w-lg">
      <TabsList>
        {files.map(file => <TabsTrigger key={file.name} value={file.name}>{file.name}</TabsTrigger>)}
      </TabsList>
      {files.map(file => (
        <TabsContent key={file.name} value={file.name}>
          <CodeBlock>
            <CodeBlockHeader>
              <CodeBlockTitle>{file.name}</CodeBlockTitle>
              <CodeBlockActions><CodeBlockCopyButton value={file.code} /></CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent lineNumbers value={file.code} language={file.language} />
          </CodeBlock>
        </TabsContent>
      ))}
    </Tabs>
  )
}
