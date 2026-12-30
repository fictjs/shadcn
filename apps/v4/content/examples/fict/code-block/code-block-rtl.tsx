import { $state } from 'fict'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '@/components/ui/code-block'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { TerminalIcon } from '@/lib/example-icons'

const copy = {
  ar: {
    description: 'ثبّت الحزم، ثم شغّل خادم التطوير.',
    title: 'الطرفية',
  },
  he: {
    description: 'התקן את החבילות, ואז הפעל את שרת הפיתוח.',
    title: 'מסוף',
  },
  en: {
    description: 'Install the packages, then start the dev server.',
    title: 'Terminal',
  },
}

export default function CodeBlockRtlExample() {
  const command = 'pnpm install\npnpm dev'
  let language = $state<keyof typeof copy>('ar')
  const dir = () => (language === 'en' ? 'ltr' : 'rtl')
  const labels = () => copy[language]
  function changeLanguage(event: Event) {
    const value = (event.currentTarget as HTMLSelectElement).value
    if (value === 'ar' || value === 'en' || value === 'he') language = value
  }
  return (
    <div class="grid w-full min-w-0 max-w-md gap-3" dir={dir()} lang={language}>
      <NativeSelect value={language} aria-label="Preview language" onChange={changeLanguage}>
        <NativeSelectOption value="ar">العربية</NativeSelectOption>
        <NativeSelectOption value="he">עברית</NativeSelectOption>
        <NativeSelectOption value="en">English</NativeSelectOption>
      </NativeSelect>
      <p class="text-sm">{labels().description}</p>
      <CodeBlock>
        <CodeBlockHeader>
          <CodeBlockTitle class="flex items-center gap-2">
            <TerminalIcon />
            {labels().title}
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={command} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent value={command} language="sh" lineNumbers />
      </CodeBlock>
    </div>
  )
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
