import { $state } from 'fict'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

const samples = [
  { name: 'Report.pdf', percent: 45, status: '2 min remaining' },
  { name: 'Presentation.pptx', percent: 78, status: '45 sec remaining' },
  { name: 'Expenses.csv', percent: 100, status: 'Complete' },
]

export default function FileUploadListExample() {
  let files = $state(samples)
  return (
    <ItemGroup class="w-full max-w-md gap-3">
      {files.map(file => (
        <Item key={file.name} variant="outline" size="sm">
          <ItemMedia variant="icon">
            <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" class="size-5">
              <path d="M6 2h8l5 5v15H5V2h1Zm8 0v6h5M8 12h8M8 16h6" />
            </svg>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{file.name}</ItemTitle>
            <Progress value={file.percent} aria-label={'Transfer progress for ' + file.name} />
            <ItemDescription>{file.percent}% · {file.status}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="ghost" aria-label={'Remove ' + file.name}
              onClick={() => { files = files.filter(row => row.name !== file.name) }}>Remove</Button>
          </ItemActions>
        </Item>
      ))}
      {files.length === 0 ? <Button variant="outline" onClick={() => { files = samples }}>Restore example files</Button> : null}
    </ItemGroup>
  )
}
