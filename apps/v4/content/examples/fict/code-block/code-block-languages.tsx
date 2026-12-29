import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block'

export default function CodeBlockLanguagesExample() {
  const files = [
    { name: 'styles.css', language: 'css', code: '.note { color: var(--muted-foreground); }' },
    { name: 'query.sql', language: 'sql', code: 'SELECT title FROM notes WHERE published = true;' },
    { name: 'stats.py', language: 'python', code: 'def average(xs):\n    return sum(xs) / len(xs)' },
  ]
  return (
    <div class="w-full max-w-lg space-y-3">
      {files.map(file => (
        <CodeBlock key={file.name}>
          <CodeBlockHeader><CodeBlockTitle>{file.name}</CodeBlockTitle></CodeBlockHeader>
          <CodeBlockContent value={file.code} language={file.language} />
        </CodeBlock>
      ))}
    </div>
  )
}
